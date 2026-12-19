// The table API generated from an app's config/tables.yaml: validation, capped pages, per-role permissions,
// a per-isolate rate limit and viewer scopes. Same routes for every table:
//   GET    /api/t/<table>?page=1&limit=100&sort=&<filters>          list (reads <table>_view, computed fields included)
//   GET    /api/t/<table>/sum?by=<field>[,<field>]&sort=&limit=&<filters>  group-by totals of numeric + computed fields
//   GET    /api/t/<table>/<id>                                    one row in the viewer's scope; `null` (200) when
//                                                                 missing, outside the scope or not an id
//   POST   /api/t/<table>            write                        create (its values in the viewer's scope)
//   PATCH  /api/t/<table>/<id>       write                        update (the row and its new values in the scope)
//   DELETE /api/t/<table>/<id>       delete                       delete
// Filters (lists and sums): `mine=1`; `<date field>_from=` / `<date field>_to=` (YYYY-MM-DD, inclusive) bound any
// date field, plain `from`/`to` the table's first date field; `q=<words>` matches as the ⌘K search does (`matching`,
// tables with a `search` entry only) and, without `sort`, ranks as it does (`searchRank`); `<field>=<value>` is equality.
// `sort` names fields, computed fields or `id` (on sums: the group fields, `count` or a total), comma separated,
// `-` first for descending: `sort=-past_due,name`. A list's `limit` is its page size (capped at page_limit); a sum's
// `limit` keeps the first groups. A sum row carries `key`, `count`, each group field by name and the totals; `key` is
// the group value for one field and the values joined with ' · ' for several.
// `mine=1` limits the rows to the requesting user's scope (app config `users.<id>.scope`), on the table itself and
// through its `ref` fields: with Sam's scope {orders: {rep: 'Sam'}}, invoices?mine=1 returns his orders' invoices.
// A scope value that is a list is `IN` (an empty list matches nothing). A read by id always applies the scope: ids
// come from URLs (detail pages), which anyone can type. It answers 200 null rather than 404 so a scoped detail page
// that opens someone else's row leaves no error in the browser console.
//   GET    /api/search?q=<words>&kinds=<table>[,<table>]&limit=5   the ⌘K palette's records (`search` below)
import type { D1Database } from '@cloudflare/workers-types';
import { z } from 'zod';
import {
  isUser,
  preferences,
  templateFields,
  type TexoAppConfig,
  type TexoRecordSearch,
  type TexoScope,
  type TexoUser,
} from './app';
import type { DataConfig, FieldConfig } from './data';

type Bind = string | number;
const fail = (msg: string, status = 400) =>
  Response.json({ error: msg }, { status });
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
/** Query keys that are not row filters. */
const options = ['page', 'limit', 'by', 'sort'];
/** One equality or IN clause; an empty list is `0` (matches nothing). */
function equals(field: string, value: Bind | readonly Bind[]) {
  if (typeof value !== 'object') return { sql: `${field} = ?`, binds: [value] };
  return {
    sql: value.length
      ? `${field} IN (${value.map(() => '?').join(', ')})`
      : '0',
    binds: [...value],
  };
}
/**
 * ORDER BY terms from `sort` (`-past_due,name`): each name must be one of `allowed` (known columns), so nothing from
 * the request but `?` binds reaches the SQL.
 */
function orderBy(sort: string, allowed: readonly string[]) {
  return sort.split(',').map((part) => {
    const desc = part.startsWith('-'),
      name = desc ? part.slice(1) : part;
    if (!allowed.includes(name)) throw Error('Bad sort: unknown field ' + name);
    return desc ? name + ' DESC' : name;
  });
}

function fieldSchema(f: FieldConfig) {
  if (f.type === 'number') {
    let n = z.number();
    if (f.min !== undefined) n = n.min(f.min);
    if (f.max !== undefined) n = n.max(f.max);
    return n;
  }
  if (f.type === 'ref') return z.number().int().positive();
  if (f.type === 'date') return date;
  if (f.type === 'enum') return z.enum(f.values as [string, ...string[]]);
  return z.string().trim().min(1).max(200);
}
const rowSchema = (fields: Readonly<Record<string, FieldConfig>>) =>
  z
    .object(
      Object.fromEntries(
        Object.entries(fields).map(([k, f]) => [
          k,
          f.required ? fieldSchema(f) : fieldSchema(f).nullish(),
        ]),
      ),
    )
    .strict();

/** `text` as a LIKE pattern part: its own `%`, `_` and `\` match literally (`ESCAPE '\'`). */
const literal = (text: string) => text.replace(/[\\%_]/g, '\\$&');
/** The words of a search query (at most 100 characters). */
function searchWords(q: string) {
  const text = q.trim();
  if (text.length > 100) throw Error('Search for at most 100 characters');
  return text.split(/\s+/).filter(Boolean);
}
/** The id a word names: `1008` or `#1008`. */
const idWord = (word: string) => {
  const digits = /^#?([1-9]\d{0,15})$/.exec(word)?.[1];
  return digits === undefined ? undefined : Number(digits);
};
/**
 * The rows of `kind` matching every word: each word is in one of the fields its title and description templates name
 * (LIKE: case-insensitive for ASCII), or is the row's id (`1008`, `#1008`). Shared by the ⌘K search and list `q=`.
 */
function matching(
  data: DataConfig,
  kind: TexoRecordSearch,
  words: readonly string[],
) {
  const columns = searchColumns(data, kind);
  const clauses: string[] = [],
    binds: Bind[] = [];
  for (const word of words) {
    const any = columns.map((c) => `${c} LIKE ? ESCAPE '\\'`);
    binds.push(...columns.map(() => `%${literal(word)}%`));
    const id = idWord(word);
    if (id !== undefined) {
      any.push('id = ?');
      binds.push(id);
    }
    clauses.push(any.length ? `(${any.join(' OR ')})` : '0');
  }
  return { clauses, binds };
}
/** The columns `kind`'s title and description templates name (fields and computed fields). */
function searchColumns(data: DataConfig, kind: TexoRecordSearch) {
  const { fields, computed = {} } = data.tables[kind.table]!;
  return [
    ...new Set([kind.title, kind.description ?? ''].flatMap(templateFields)),
  ].filter((c) => Object.hasOwn(fields, c) || Object.hasOwn(computed, c));
}
/**
 * How the rows of `kind` matching `q` rank, as ORDER BY terms ahead of newest first: the row whose id `q` names (one
 * word), then the title's first field equal to `q`, then starting with it, then the kind's `prefer` hints in order
 * (`'home'`: the rows in the viewer's `home`). Shared by the ⌘K search and list `q=` without `sort`.
 */
function searchRank(
  data: DataConfig,
  kind: TexoRecordSearch,
  q: string,
  home: TexoScope | undefined,
) {
  const words = searchWords(q);
  const id = words.length === 1 ? idWord(words[0]!) : undefined;
  const lead = words.length
    ? templateFields(kind.title).find((c) =>
        searchColumns(data, kind).includes(c),
      )
    : undefined;
  const tiers = [
    ...(id === undefined ? [] : [{ sql: 'id = ?', bind: id }]),
    ...(lead
      ? [
          { sql: `${lead} LIKE ? ESCAPE '\\'`, bind: literal(q) },
          { sql: `${lead} LIKE ? ESCAPE '\\'`, bind: `${literal(q)}%` },
        ]
      : []),
  ];
  const terms: string[] = [],
    binds: Bind[] = [];
  if (tiers.length) {
    terms.push(
      `CASE ${tiers.map((r, i) => `WHEN ${r.sql} THEN ${i}`).join(' ')} ELSE ${tiers.length} END`,
    );
    binds.push(...tiers.map((r) => r.bind));
  }
  for (const hint of preferences(kind)) {
    if (hint === 'home') {
      const own =
        home && scopeClauses(data, kind.table, home, new Set([kind.table]));
      if (!own?.clauses.length) continue;
      terms.push(`CASE WHEN ${own.clauses.join(' AND ')} THEN 0 ELSE 1 END`);
      binds.push(...own.binds);
    } else {
      terms.push(`CASE WHEN ${hint.field} = ? THEN 0 ELSE 1 END`);
      binds.push(hint.value);
    }
  }
  return { terms, binds };
}

/** The scope of `table` for one user: its own filters plus `ref IN (scoped rows)` for each scoped referenced table. */
function scopeClauses(
  data: DataConfig,
  table: string,
  scope: TexoScope,
  seen: Set<string>,
): { clauses: string[]; binds: Bind[] } {
  const clauses: string[] = [],
    binds: Bind[] = [];
  for (const [field, value] of Object.entries(scope[table] ?? {})) {
    const clause = equals(field, value);
    clauses.push(clause.sql);
    binds.push(...clause.binds);
  }
  for (const [field, f] of Object.entries(data.tables[table]!.fields)) {
    if (f.type !== 'ref' || !f.table || seen.has(f.table)) continue;
    const inner = scopeClauses(
      data,
      f.table,
      scope,
      new Set([...seen, f.table]),
    );
    if (!inner.clauses.length) continue;
    clauses.push(
      `${field} IN (SELECT id FROM ${f.table} WHERE ${inner.clauses.join(' AND ')})`,
    );
    binds.push(...inner.binds);
  }
  return { clauses, binds };
}

/**
 * Why writing `values` to a row of `table` would put it outside `user`'s scope, or null when it stays inside: a scoped
 * field set to a value outside the scope, or a `ref` to a row the user cannot see (or that does not exist). `create`:
 * a scoped field or a ref to a scoped table left out counts too, since the new row would not be theirs.
 */
export async function outOfScope(
  db: D1Database,
  data: DataConfig,
  user: TexoUser,
  table: string,
  values: Record<string, Bind | null>,
  create: boolean,
) {
  const within = `within your scope (${user.scopeLabel})`;
  for (const [field, allowed] of Object.entries(user.scope[table] ?? {})) {
    const value = values[field];
    if (value === undefined) {
      if (create) return `${field} must be set ${within}`;
      continue;
    }
    const list: readonly Bind[] =
      typeof allowed === 'object' ? allowed : [allowed];
    if (value === null || !list.includes(value))
      return `${field} must stay ${within}`;
  }
  for (const [field, f] of Object.entries(data.tables[table]!.fields)) {
    if (f.type !== 'ref' || !f.table) continue;
    const scoped = scopeClauses(data, f.table, user.scope, new Set([f.table]));
    const ref = values[field];
    if (ref === undefined || ref === null) {
      if (scoped.clauses.length && (create || ref === null))
        return `${field} must be one of yours (${user.scopeLabel})`;
      continue;
    }
    const found = await db
      .prepare(
        `SELECT 1 FROM ${f.table} WHERE ${['id = ?', ...scoped.clauses].join(' AND ')}`,
      )
      .bind(ref, ...scoped.binds)
      .first();
    if (!found)
      return `${field} ${ref} is not one of yours (${user.scopeLabel})`;
  }
  return null;
}

/**
 * WHERE clause from the query string: `<date field>_from`/`_to` bound that date field (plain `from`/`to` the first
 * one), `mine=1` applies `scope`, `q` matches the words as `search` (the table's ⌘K entry) does, any other field is
 * equality. Throws on unknown filters and bad values.
 */
export function where(
  data: DataConfig,
  table: string,
  params: URLSearchParams,
  scope: TexoScope,
  search?: TexoRecordSearch,
) {
  const fields = data.tables[table]!.fields;
  const dateCol = Object.keys(fields).find((k) => fields[k]!.type === 'date');
  const clauses: string[] = [],
    binds: Bind[] = [];
  for (const [key, value] of params) {
    if (options.includes(key)) continue;
    if (key === 'mine') {
      if (value !== '1') throw Error('Bad mine: use mine=1');
      const scoped = scopeClauses(data, table, scope, new Set([table]));
      clauses.push(...scoped.clauses);
      binds.push(...scoped.binds);
      continue;
    }
    if (key === 'q' && !Object.hasOwn(fields, key)) {
      if (!search)
        throw Error(`Unknown filter q: ${table} has no search entry`);
      const matched = matching(data, search, searchWords(value));
      clauses.push(...matched.clauses);
      binds.push(...matched.binds);
      continue;
    }
    const range = /^(.+)_(from|to)$/.exec(key);
    const rangeCol =
      (key === 'from' || key === 'to') && !Object.hasOwn(fields, key)
        ? dateCol
        : range &&
            !Object.hasOwn(fields, key) &&
            Object.hasOwn(fields, range[1]!) &&
            fields[range[1]!]!.type === 'date'
          ? range[1]
          : undefined;
    if (rangeCol) {
      if (!date.safeParse(value).success) throw Error('Bad ' + key);
      clauses.push(`${rangeCol} ${key.endsWith('from') ? '>=' : '<='} ?`);
      binds.push(value);
      continue;
    }
    if (key !== 'id' && !Object.hasOwn(fields, key))
      throw Error('Unknown filter ' + key);
    clauses.push(`${key} = ?`);
    binds.push(
      key === 'id' || ['number', 'ref'].includes(fields[key]!.type)
        ? Number(value)
        : value,
    );
  }
  return {
    sql: clauses.length ? ' WHERE ' + clauses.join(' AND ') : '',
    binds,
  };
}

/** Creates the API for one app; the returned handler serves `/api/t/<path>`. */
export function createTableApi(app: TexoAppConfig, data: DataConfig) {
  const schemas = Object.fromEntries(
    Object.entries(data.tables).map(([name, t]) => [name, rowSchema(t.fields)]),
  );
  const hits = new Map<string, { n: number; reset: number }>();
  function limited(ip: string) {
    const now = Date.now(),
      hit = hits.get(ip);
    if (!hit || hit.reset < now) {
      hits.set(ip, { n: 1, reset: now + 60000 });
      return false;
    }
    return ++hit.n > data.rate_limit_per_minute;
  }

  const searchOf = (table: string) =>
    app.search?.find((s) => s.table === table);

  /**
   * `GET /api/search`: the records the ⌘K palette finds, read in the database (not a capped client-side list). Each
   * kind is one of the app config's `search` entries (`kinds` = their tables, default all). A row matches when every
   * word of `q` is in one of the fields its title and description templates name (LIKE: case-insensitive for ASCII)
   * or is its id (`1008` or `#1008`). Always in the viewer's scope; the role needs read.
   * Answers `{<table>: {rows, total}}`: `total` rows match, `rows` are the first `limit` (1-20, default 5) of them:
   * the row whose id `q` names first, then the title's first field equal to `q`, then starting with it, then the rest,
   * so an id or an exact name is never crowded out; within each tier the kind's `prefer` hints, then newest first
   * (`searchRank`). The rest are on the kind's list page (`/api/t/<table>?q=`).
   */
  async function search(req: Request, db: D1Database): Promise<Response> {
    if (limited(req.headers.get('CF-Connecting-IP') ?? 'local'))
      return fail('Rate limited', 429);
    const who = req.headers.get('X-User');
    if (!isUser(app, who)) return fail('Pick a user', 401);
    const user = app.users[who]!;
    if (!(data.roles[user.role] ?? []).includes('read'))
      return fail('Forbidden', 403);
    const url = new URL(req.url);
    const q = (url.searchParams.get('q') ?? '').trim();
    if (q.length > 100) return fail('Search for at most 100 characters');
    const words = searchWords(q);
    const limit = url.searchParams.get('limit') ?? '5';
    if (!/^([1-9]|1\d|20)$/.test(limit)) return fail('Bad limit: 1 to 20');
    const kinds = url.searchParams.get('kinds')?.split(',');
    const searchable = app.search ?? [];
    const unknown = kinds?.find((k) => !searchable.some((s) => s.table === k));
    if (unknown !== undefined) return fail(`Unknown search kind "${unknown}"`);
    const found: Record<string, { rows: unknown[]; total: number }> = {};
    if (!words.length) return Response.json(found);
    for (const kind of searchable) {
      if (kinds && !kinds.includes(kind.table)) continue;
      const scoped = scopeClauses(
        data,
        kind.table,
        user.scope,
        new Set([kind.table]),
      );
      const matched = matching(data, kind, words);
      const filter = `FROM ${kind.table}_view WHERE ${[...scoped.clauses, ...matched.clauses].join(' AND ')}`;
      const binds = [...scoped.binds, ...matched.binds];
      const rank = searchRank(data, kind, q, user.home);
      const [rows, total] = await db.batch([
        db
          .prepare(
            `SELECT * ${filter} ORDER BY ${[...rank.terms, 'id DESC'].join(', ')} LIMIT ?`,
          )
          .bind(...binds, ...rank.binds, Number(limit)),
        db.prepare(`SELECT COUNT(*) AS n ${filter}`).bind(...binds),
      ]);
      found[kind.table] = {
        rows: rows!.results,
        total: (total!.results[0] as { n: number }).n,
      };
    }
    return Response.json(found);
  }

  async function tableApi(
    req: Request,
    db: D1Database,
    path: string,
  ): Promise<Response> {
    if (limited(req.headers.get('CF-Connecting-IP') ?? 'local'))
      return fail('Rate limited', 429);
    const who = req.headers.get('X-User');
    if (!isUser(app, who)) return fail('Pick a user', 401);
    const user = app.users[who]!;
    const can = data.roles[user.role] ?? [];
    const [table, id] = path.split('/') as [string, string | undefined];
    if (!Object.hasOwn(data.tables, table)) return fail('Unknown table', 404);
    const { fields, computed = {} } = data.tables[table]!;
    const view = table + '_view';
    const url = new URL(req.url);
    try {
      if (req.method === 'GET') {
        if (!can.includes('read')) return fail('Forbidden', 403);
        const sort = url.searchParams.get('sort');
        if (id === 'sum') {
          const by = (url.searchParams.get('by') ?? '').split(',');
          const unknown = by.find((f) => !Object.hasOwn(fields, f));
          if (unknown !== undefined)
            return fail(`Unknown group field "${unknown}"`);
          if (new Set(by).size < by.length) return fail('Repeated group field');
          // A group field is reported as its value, not summed.
          const totals = [
            ...Object.keys(fields).filter((k) => fields[k]!.type === 'number'),
            ...Object.keys(computed),
          ].filter((k) => !by.includes(k));
          const limit = url.searchParams.get('limit');
          if (limit !== null && !/^[1-9]\d*$/.test(limit))
            return fail('Bad limit');
          const order =
            sort === null
              ? by
              : orderBy(sort, [...by, 'count', ...totals]).concat(by);
          const w = where(
            data,
            table,
            url.searchParams,
            user.scope,
            searchOf(table),
          );
          const rows = await db
            .prepare(
              `SELECT ${by.join(', ')}, COUNT(*) AS count${totals.map((k) => `, ROUND(SUM(${k}),2) AS ${k}`).join('')} FROM ${view}${w.sql} GROUP BY ${by.join(', ')} ORDER BY ${order.join(', ')}${limit === null ? '' : ' LIMIT ?'}`,
            )
            .bind(...w.binds, ...(limit === null ? [] : [Number(limit)]))
            .all<Record<string, Bind | null>>();
          return Response.json(
            rows.results.map((row) => ({
              key:
                by.length === 1
                  ? row[by[0]!]
                  : by.map((f) => row[f] ?? '').join(' · '),
              ...row,
            })),
          );
        }
        if (id) {
          if (!/^[1-9]\d*$/.test(id)) return Response.json(null);
          const w = where(
            data,
            table,
            new URLSearchParams({ mine: '1', id }),
            user.scope,
          );
          const row = await db
            .prepare(`SELECT * FROM ${view}${w.sql}`)
            .bind(...w.binds)
            .first();
          return Response.json(row ?? null);
        }
        const limit = Math.min(
          data.page_limit,
          Math.max(
            1,
            Number(url.searchParams.get('limit') ?? data.page_limit) ||
              data.page_limit,
          ),
        );
        const page = Math.max(
          1,
          Number(url.searchParams.get('page') ?? 1) || 1,
        );
        const kind = searchOf(table);
        const w = where(data, table, url.searchParams, user.scope, kind);
        const dateCol = Object.keys(fields).find(
          (k) => fields[k]!.type === 'date',
        );
        // `q` without `sort` ranks as the ⌘K search does, then the list's own order.
        const q = Object.hasOwn(fields, 'q') ? null : url.searchParams.get('q');
        const rank =
          sort === null && kind && q !== null
            ? searchRank(data, kind, q.trim(), user.home)
            : { terms: [], binds: [] };
        const sorted =
          sort === null
            ? null
            : orderBy(sort, [
                'id',
                ...Object.keys(fields),
                ...Object.keys(computed),
              ]);
        // `id` last keeps pages stable when sort values repeat.
        const order = sorted
          ? sorted
              .concat(sorted.some((t) => /^id( DESC)?$/.test(t)) ? [] : ['id'])
              .join(', ')
          : [...rank.terms, dateCol ? `${dateCol} DESC, id DESC` : 'id'].join(
              ', ',
            );
        const [rows, total] = await db.batch([
          db
            .prepare(
              `SELECT * FROM ${view}${w.sql} ORDER BY ${order} LIMIT ? OFFSET ?`,
            )
            .bind(...w.binds, ...rank.binds, limit, (page - 1) * limit),
          db
            .prepare(`SELECT COUNT(*) AS n FROM ${view}${w.sql}`)
            .bind(...w.binds),
        ]);
        return Response.json({
          rows: rows!.results,
          page,
          limit,
          total: (total!.results[0] as { n: number }).n,
        });
      }
      const need = req.method === 'DELETE' ? 'delete' : 'write';
      if (!can.includes(need))
        return fail('Forbidden: ' + user.role + ' cannot ' + need, 403);
      // A row outside the user's scope is not found, as on GET.
      const target = id
        ? where(data, table, new URLSearchParams({ mine: '1', id }), user.scope)
        : undefined;
      if (req.method === 'DELETE' && target) {
        const r = await db
          .prepare(`DELETE FROM ${table}${target.sql}`)
          .bind(...target.binds)
          .run();
        return r.meta.changes
          ? Response.json({ ok: true })
          : fail('Not found', 404);
      }
      const body = await req.json().catch(() => null);
      const parsed = (
        req.method === 'PATCH' ? schemas[table]!.partial() : schemas[table]!
      ).safeParse(body);
      if (!parsed.success)
        return fail(
          parsed.error.issues
            .map((i) => `${i.path.join('.')}: ${i.message}`)
            .join('; '),
        );
      const row = parsed.data as Record<string, Bind | null>;
      const keys = Object.keys(row);
      if (!keys.length) return fail('Nothing to change');
      // The values themselves stay in the scope: no row created for, or moved to, someone else's records.
      const outside = await outOfScope(
        db,
        data,
        user,
        table,
        row,
        req.method === 'POST',
      );
      if (outside) return fail('Forbidden: ' + outside, 403);
      if (req.method === 'POST' && !id) {
        const created = await db
          .prepare(
            `INSERT INTO ${table}(${keys.join(',')}) VALUES(${keys.map(() => '?').join(',')}) RETURNING id`,
          )
          .bind(...keys.map((k) => row[k] ?? null))
          .first<{ id: number }>();
        return Response.json(created, { status: 201 });
      }
      if (req.method === 'PATCH' && target) {
        const r = await db
          .prepare(
            `UPDATE ${table} SET ${keys.map((k) => k + '=?').join(',')}${target.sql}`,
          )
          .bind(...keys.map((k) => row[k] ?? null), ...target.binds)
          .run();
        return r.meta.changes
          ? Response.json({ ok: true })
          : fail('Not found', 404);
      }
      return fail('Method not allowed', 405);
    } catch (e) {
      return fail(e instanceof Error ? e.message : 'Bad request');
    }
  }
  return Object.assign(tableApi, { search });
}
