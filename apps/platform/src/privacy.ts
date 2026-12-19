// What Ask AI's model may see of an app's rows (`assistant.dataToModel` in texo.app.ts, `pii` in config/tables.yaml).
// The Worker (chat.ts) applies it before anything leaves for the watcher, so in `redacted` and `aggregates` neither
// the watcher nor the model ever holds a personal value: a query result comes back as `forModel` makes it, the
// conversation and draft text it reads have stored personal values replaced by placeholders (`scrubText`), and the
// views the user sees (tables, stats, charts, placeholders in the model's words) are filled in from the real rows for
// that user only. Worker-, browser- and Node-safe (no imports).
import type { DataToModel } from './app';
import type { DataConfig } from './data';

type Value = string | number | null;
type Row = Record<string, Value>;
/** A query's result as the table API answers it: a list page or group totals (`rows`), or one row. */
export type QueryResult =
  | { rows: Row[]; total?: number; page?: number; limit?: number }
  | { row: Row | null };

/** `«customers_17.name»`: the value of `field` on row `id` of `table`, which only the user sees. */
export const placeholder = (table: string, id: number, field: string) =>
  `«${table}_${id}.${field}»`;
/** What a typed personal value of a row outside the user's scope becomes: nothing to fill in. */
export const unseen = '«private»';
const pattern = '«([a-z_][a-z0-9_]*)_([1-9]\\d*)\\.([a-z_][a-z0-9_]*)»';
export type Placeholder = {
  text: string;
  table: string;
  id: number;
  field: string;
};
/** Every placeholder in `text`. */
export const placeholdersIn = (text: string): Placeholder[] =>
  [...text.matchAll(new RegExp(pattern, 'g'))].map((m) => ({
    text: m[0],
    table: m[1]!,
    id: Number(m[2]),
    field: m[3]!,
  }));
/** The placeholder a whole value is (`"«trucks_3.name»"`), or null. */
export function placeholderOf(value: unknown): Placeholder | null {
  if (typeof value !== 'string') return null;
  const m = new RegExp(`^${pattern}$`).exec(value.trim());
  return m
    ? { text: m[0], table: m[1]!, id: Number(m[2]), field: m[3]! }
    : null;
}

/** The marked personal fields of `table`: those marked `pii`, every field of a `pii` table. A `ref` is an id. */
const markedFields = (data: DataConfig, table: string) => {
  const t = data.tables[table]!;
  return Object.entries(t.fields)
    .filter(([, f]) => f.type !== 'ref' && (t.pii || f.pii))
    .map(([k]) => k);
};

/**
 * The personal fields of `table`: those marked (`markedFields`), and each computed field whose SQL names a personal
 * field of any table (a subquery into another table counts), a `pii` table, or another personal computed field. Erring
 * on the safe side, a computed field that merely shares a word with a personal field's name is personal too.
 */
export function piiFields(data: DataConfig, table: string) {
  const t = data.tables[table]!;
  const out = new Set(markedFields(data, table));
  const names = new Set(
    Object.entries(data.tables).flatMap(([name, other]) => [
      ...markedFields(data, name),
      ...(other.pii ? [name] : []),
    ]),
  );
  const computed = Object.entries(t.computed ?? {});
  for (let grew = true; grew; ) {
    grew = false;
    for (const [k, sql] of computed)
      if (
        !out.has(k) &&
        (t.pii ||
          [...names, ...out].some((f) => new RegExp(`\\b${f}\\b`).test(sql)))
      ) {
        out.add(k);
        grew = true;
      }
  }
  return out;
}

/** The field that names a row of `table` (its first text field), as group totals label a reference with it. */
export const labelField = (data: DataConfig, table: string) =>
  Object.entries(data.tables[table]!.fields).find(
    ([, g]) => g.type === 'text',
  )?.[0];

/**
 * Whether a group value of `field` reaches the model as a placeholder (it then needs a row id that has the value). A
 * reference is an id and an empty group is null in every mode; an enum value is part of the schema the model reads.
 */
export function needsHandle(
  mode: DataToModel,
  data: DataConfig,
  table: string,
  field: string,
) {
  if (mode === 'full') return false;
  const type = data.tables[table]!.fields[field]!.type;
  if (type === 'ref') return false;
  if (piiFields(data, table).has(field)) return true;
  return mode === 'aggregates' && type !== 'enum';
}

/** What a query asked for, as the model's view of its result depends on it. */
export type ModelQuery = { table: string; kind?: string; by?: string[] };
/** Per group field that `needsHandle`: a row id for each group value, so the placeholder fills in for the user. */
export type GroupIds = Record<string, Map<Value, number>>;

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * A query result as the model may see it under `mode` (`full`: as it is). `redacted`: rows with each personal value a
 * placeholder; group totals of personal numbers left out. `aggregates`: list -> `{rows, total, ids, sum, average}` over
 * numeric fields that are not personal; row -> `{row: {id}}`; group totals -> each group's count and those totals, its
 * group values as placeholders (enum values and referenced ids as they are).
 */
export function forModel(
  mode: DataToModel,
  data: DataConfig,
  query: ModelQuery,
  result: QueryResult,
  groupIds: GroupIds = {},
): unknown {
  if (mode === 'full') return result;
  const { table } = query;
  const t = data.tables[table]!;
  const pii = piiFields(data, table);
  const redact = (row: Row) =>
    Object.fromEntries(
      Object.entries(row).map(([k, v]) => [
        k,
        v !== null && pii.has(k) ? placeholder(table, Number(row.id), k) : v,
      ]),
    );
  if ('row' in result) {
    const { row } = result;
    if (!row) return { row: null };
    return { row: mode === 'redacted' ? redact(row) : { id: row.id } };
  }
  const { rows } = result;
  if (query.kind === 'sum') {
    const by = query.by ?? [];
    return {
      rows: rows.map((row) => {
        const out: Row = {};
        const parts: Value[] = [];
        for (const f of by) {
          const v = row[f] ?? null;
          const id = groupIds[f]?.get(v);
          const shown =
            v === null || !needsHandle(mode, data, table, f)
              ? v
              : id
                ? placeholder(table, id, f)
                : unseen;
          out[f] = shown;
          parts.push(shown);
          const def = t.fields[f]!;
          const label = row[f + '_label'];
          if (def.type !== 'ref' || label === undefined) continue;
          const name = labelField(data, def.table!)!;
          out[f + '_label'] =
            label !== null &&
            typeof v === 'number' &&
            (mode === 'aggregates' || piiFields(data, def.table!).has(name))
              ? placeholder(def.table!, v, name)
              : label;
        }
        out.key =
          by.length === 1 ? parts[0]! : parts.map((p) => p ?? '').join(' · ');
        out.count = row.count ?? null;
        for (const [k, v] of Object.entries(row))
          if (
            !Object.hasOwn(out, k) &&
            !by.includes(k) &&
            !k.endsWith('_label') &&
            !pii.has(k)
          )
            out[k] = v;
        return out;
      }),
    };
  }
  if (mode === 'redacted') return { ...result, rows: rows.map(redact) };
  const numeric = [
    ...Object.entries(t.fields)
      .filter(([, f]) => f.type === 'number')
      .map(([k]) => k),
    ...Object.keys(t.computed ?? {}),
  ].filter((k) => !pii.has(k));
  const sum: Record<string, number> = {},
    average: Record<string, number> = {};
  for (const k of numeric) {
    const values = rows.flatMap((r) =>
      typeof r[k] === 'number' ? [r[k] as number] : [],
    );
    if (!values.length) continue;
    const s = values.reduce((a, b) => a + b, 0);
    sum[k] = round(s);
    average[k] = round(s / values.length);
  }
  return {
    rows: rows.length,
    total: result.total ?? rows.length,
    ids: rows.map((r) => r.id),
    sum,
    average,
  };
}

/** A stored personal value found in model-bound text, and what replaces it there. */
export type Mention = { value: string; placeholder: string };

/** `text` with every mentioned value (any case, longest first) replaced by its placeholder. */
export function scrubText(text: string, mentions: readonly Mention[]) {
  if (!mentions.length || !text) return text;
  const by = new Map(
    mentions.map((m) => [m.value.toLowerCase(), m.placeholder]),
  );
  const source = [...by.keys()]
    .sort((a, b) => b.length - a.length)
    .map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  return text.replace(
    new RegExp(source, 'gi'),
    (found) => by.get(found.toLowerCase()) ?? unseen,
  );
}

/** `text` with each placeholder the user may see filled in (`values`, by placeholder); others stay as they are. */
export function fillText(
  text: string,
  values: ReadonlyMap<string, Value>,
  markdown = false,
) {
  if (!text.includes('«')) return text;
  return text.replace(new RegExp(pattern, 'g'), (p) => {
    const v = values.get(p);
    if (v === undefined) return p;
    const s = v === null ? '(none)' : String(v);
    // Markdown-escaped, so a value fills a bubble as plain text.
    return markdown ? s.replace(/[\\`*_[\]()<>#|~!]/g, '\\$&') : s;
  });
}
