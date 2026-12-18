// The table API generated from an app's config/tables.yaml: validation, capped pages, per-role permissions,
// a per-isolate rate limit and viewer scopes. Same routes for every table:
//   GET    /api/t/<table>?page=1&limit=100&sort=&<filters>          list (reads <table>_view, computed fields included)
//   GET    /api/t/<table>/sum?by=<field>[,<field>]&sort=&limit=&<filters>  group-by totals of numeric + computed fields
//   GET    /api/t/<table>/<id>                                    one row in the viewer's scope; `null` (200) when
//                                                                 missing, outside the scope or not an id
//   POST   /api/t/<table>            write                        create
//   PATCH  /api/t/<table>/<id>       write                        update
//   DELETE /api/t/<table>/<id>       delete                       delete
// Filters (lists and sums): `mine=1`; `<date field>_from=` / `<date field>_to=` (YYYY-MM-DD, inclusive) bound any
// date field, plain `from`/`to` the table's first date field; `<field>=<value>` is equality.
// `sort` names fields, computed fields or `id` (on sums: the group fields, `count` or a total), comma separated,
// `-` first for descending: `sort=-past_due,name`. A list's `limit` is its page size (capped at page_limit); a sum's
// `limit` keeps the first groups. A sum row carries `key`, `count`, each group field by name and the totals; `key` is
// the group value for one field and the values joined with ' · ' for several.
// `mine=1` limits the rows to the requesting user's scope (app config `users.<id>.scope`), on the table itself and
// through its `ref` fields: with Sam's scope {orders: {rep: 'Sam'}}, invoices?mine=1 returns his orders' invoices.
// A scope value that is a list is `IN` (an empty list matches nothing). A read by id always applies the scope: ids
// come from URLs (detail pages), which anyone can type. It answers 200 null rather than 404 so a scoped detail page
// that opens someone else's row leaves no error in the browser console.
import type { D1Database } from '@cloudflare/workers-types';
import { z } from 'zod';
import { isUser, type TexoAppConfig, type TexoScope } from './app';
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
 * WHERE clause from the query string: `<date field>_from`/`_to` bound that date field (plain `from`/`to` the first
 * one), `mine=1` applies `scope`, any other field is equality. Throws on unknown filters and bad values.
 */
export function where(
  data: DataConfig,
  table: string,
  params: URLSearchParams,
  scope: TexoScope,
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

  return async function tableApi(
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
          const w = where(data, table, url.searchParams, user.scope);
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
        const w = where(data, table, url.searchParams, user.scope);
        const dateCol = Object.keys(fields).find(
          (k) => fields[k]!.type === 'date',
        );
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
          : dateCol
            ? `${dateCol} DESC, id DESC`
            : 'id';
        const [rows, total] = await db.batch([
          db
            .prepare(
              `SELECT * FROM ${view}${w.sql} ORDER BY ${order} LIMIT ? OFFSET ?`,
            )
            .bind(...w.binds, limit, (page - 1) * limit),
          db
            .prepare(`SELECT COUNT(*) AS n FROM ${table}${w.sql}`)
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
      if (req.method === 'DELETE' && id) {
        const r = await db
          .prepare(`DELETE FROM ${table} WHERE id=?`)
          .bind(Number(id))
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
      if (req.method === 'POST' && !id) {
        const created = await db
          .prepare(
            `INSERT INTO ${table}(${keys.join(',')}) VALUES(${keys.map(() => '?').join(',')}) RETURNING id`,
          )
          .bind(...keys.map((k) => row[k] ?? null))
          .first<{ id: number }>();
        return Response.json(created, { status: 201 });
      }
      if (req.method === 'PATCH' && id) {
        const r = await db
          .prepare(
            `UPDATE ${table} SET ${keys.map((k) => k + '=?').join(',')} WHERE id=?`,
          )
          .bind(...keys.map((k) => row[k] ?? null), Number(id))
          .run();
        return r.meta.changes
          ? Response.json({ ok: true })
          : fail('Not found', 404);
      }
      return fail('Method not allowed', 405);
    } catch (e) {
      return fail(e instanceof Error ? e.message : 'Bad request');
    }
  };
}
