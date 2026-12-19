// The page spec language: OpenUI Lang (the parser of @openuidev/lang-core, pinned) over Texo's spec vocabulary. This
// module has no React, so the platform's build and the builder can parse, check and prompt with it; ./render draws a
// checked program with Texo components. A program reads data only through sources (Records, Totals and what derives
// from them), computes only through ./expr, and reads the host page's state only as `$name` params.
import {
  createLibrary,
  createParser,
  createStreamingParser,
  defineComponent,
  type ElementNode,
  type ParseResult,
} from '@openuidev/lang-core';
import { z } from 'zod/v4';
import { exprFields, parseExpr } from './expr';

const def = <T extends z.ZodObject>(
  name: string,
  description: string,
  props: T,
) => defineComponent({ name, description, props, component: null });
const where = z
  .record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
  .optional()
  .describe(
    'equality on fields ({supplier: "Shell"}), or <date field>_from / _to (YYYY-MM-DD)',
  );
const days = z
  .number()
  .optional()
  .describe("bounds the table's first date field to the last N days");
const source = z
  .any()
  .describe('a source: Records, Totals, Join, Compute, Group or Filter');
/** Value formats of columns, stats and chart axes. `score`: a 0-100 value drawn as a gauge. */
export const specFormats = [
  'text',
  'number',
  'integer',
  'currency',
  'percent',
  'date',
  'score',
] as const;
const format = z.enum(specFormats).optional();

// ---- sources: data, never drawn ----
const Records = def(
  'Records',
  "Rows of a table in the viewer's scope.",
  z.object({ table: z.string(), where, lastDays: days }),
);
const Totals = def(
  'Totals',
  'Server totals, one row per group: {key, count, <by field>, <sum of every numeric field>}.',
  z.object({
    table: z.string(),
    by: z.string().describe('group field, e.g. "truck_id"'),
    where,
    lastDays: days,
  }),
);
const Join = def(
  'Join',
  'Adds the row of `table` that field `on` points to, under `as`: Join(src, "trucks", "truck_id", "truck") gives truck.name.',
  z.object({ source, table: z.string(), on: z.string(), as: z.string() }),
);
const Field = def(
  'Field',
  'A computed field: its name and an expression over the row (fields, numbers, + - * / %, comparisons, && || !, a ? b : c, round(x, digits), abs, min(a, b), max(a, b), clamp(x, lo, hi)) and over every row of the source (sum(x), avg(x), min(x), max(x), count(), norm(x) = 0..1 within the source, rank(x) = 1 for the largest).',
  z.object({ name: z.string(), expr: z.string() }),
);
const Compute = def(
  'Compute',
  'The source with computed fields added in order (a later field may use an earlier one).',
  z.object({ source, fields: z.array(Field.ref) }),
);
const Agg = def(
  'Agg',
  'One value per group: fn over the expression of each row in the group (count needs no expression).',
  z.object({
    name: z.string(),
    fn: z.enum(['sum', 'avg', 'min', 'max', 'count']),
    expr: z.string().optional(),
  }),
);
const Group = def(
  'Group',
  'Groups the rows of the source by a field: one row per group, {key, count, <by field>, <each Agg>}. Compute per row first, then Group, then Compute again for scores over the groups.',
  z.object({ source, by: z.string(), aggs: z.array(Agg.ref) }),
);
const Filter = def(
  'Filter',
  'The rows of the source where the expression is true.',
  z.object({ source, expr: z.string() }),
);

// ---- layout and display ----
const Text = def(
  'Text',
  'A line of copy; tone "dimmed" for a note.',
  z.object({
    text: z.string(),
    tone: z.enum(['default', 'dimmed']).optional(),
  }),
);
const Stat = def(
  'Stat',
  'One headline number: an expression over the source (e.g. "sum(savings)").',
  z.object({ label: z.string(), source, value: z.string(), format }),
);
const Stats = def(
  'Stats',
  'A row of 2-6 Stat on one surface.',
  z.object({ items: z.array(Stat.ref) }),
);
const Column = def(
  'Column',
  'A table column: label, then a field of the row (computed and joined fields too, e.g. "truck.name").',
  z.object({ label: z.string(), field: z.string(), format }),
);
const Highlight = def(
  'Highlight',
  'Marks the top N rows by a field with a badge (label default "Top N").',
  z.object({ top: z.number(), by: z.string(), label: z.string().optional() }),
);
const Table = def(
  'Table',
  'A sortable table of the source. sort "-score" = descending; limit = at most N rows.',
  z.object({
    source,
    columns: z.array(Column.ref),
    sort: z.string().optional(),
    limit: z.number().optional(),
    highlight: z.optional(Highlight.ref),
    open: z
      .string()
      .optional()
      .describe(
        'the page a row opens: a listed page path, each :param a field of the row ("/trucks/:truck_id")',
      ),
  }),
);
const Series = def(
  'Series',
  'One series of a chart: a numeric field of the row and its label.',
  z.object({ field: z.string(), label: z.string() }),
);
const Chart = def(
  'Chart',
  'A bar, line or area chart of the source: x is the category field ("truck.name", "date"); format and unit label the values ("currency", "percent", unit "gal").',
  z.object({
    kind: z.enum(['bar', 'line', 'area']),
    source,
    x: z.string(),
    series: z.array(Series.ref),
    sort: z.string().optional(),
    limit: z.number().optional(),
    format,
    unit: z.string().optional(),
  }),
);
const Gauges = def(
  'Gauges',
  'A ring gauge per row (0-100): the label field and the value field, best first (sort, limit as in Table).',
  z.object({
    source,
    label: z.string(),
    value: z.string(),
    sort: z.string().optional(),
    limit: z.number().optional(),
  }),
);
const block = z.union([
  Text.ref,
  Stats.ref,
  Table.ref,
  Chart.ref,
  Gauges.ref,
  z.any(),
]);
const Section = def(
  'Section',
  'A titled block holding charts, tables, stats or text.',
  z.object({
    title: z.string(),
    children: z.array(block),
    description: z.string().optional(),
  }),
);
const Grid = def(
  'Grid',
  'Blocks side by side (columns 1-4).',
  z.object({ children: z.array(block), columns: z.number().optional() }),
);
const Page = def(
  'Page',
  'A whole page: title, its blocks, a one-line description, and optionally a day-range switch in its header.',
  z.object({
    title: z.string(),
    children: z.array(block),
    description: z.string().optional(),
    ranges: z
      .array(z.number())
      .optional()
      .describe(
        'day ranges the header switch offers ([7, 30, 90]); the blocks read the chosen one as $range',
      ),
    range: z
      .number()
      .optional()
      .describe('the range shown first (default: the first of ranges)'),
  }),
);
const Blocks = def(
  'Blocks',
  'Blocks added to a slot of an existing page, which keeps everything it has: the page file and slot name from the page list.',
  z.object({ page: z.string(), slot: z.string(), children: z.array(block) }),
);

export const texoSpecLibrary = createLibrary({
  root: 'Page',
  components: [
    Page,
    Blocks,
    Section,
    Grid,
    Text,
    Stats,
    Stat,
    Table,
    Column,
    Highlight,
    Chart,
    Series,
    Gauges,
    Records,
    Totals,
    Join,
    Compute,
    Field,
    Group,
    Agg,
    Filter,
  ],
});
const schema = texoSpecLibrary.toJSONSchema();
const parser = createParser(schema);

/** Data blocks: each reads one source (Stats: one per Stat). */
export const sourceNames = [
  'Records',
  'Totals',
  'Join',
  'Compute',
  'Group',
  'Filter',
] as const;
export type SpecNode = ElementNode;
export type SpecParse = ParseResult;
/** Parses a whole program. */
export const parseSpec = (src: string): SpecParse => parser.parse(src);
/** A parser for a program still arriving: `set(textSoFar, done)` re-parses only the delta. */
export const streamSpec = () => createStreamingParser(schema);

/** What the viewer may read, from the app's tables (only those their role can read): field -> type. */
export type SpecSchema = {
  tables: Record<string, Record<string, string>>;
  /** The page paths a Table row may open ("/trucks/:id"); none when absent. */
  routes?: string[];
};
/** Where a program goes: a whole page, or a slot of a base page with the params that page exposes. */
export type SpecTarget =
  | { kind: 'page' }
  | {
      kind: 'blocks';
      /** page file -> its slots -> the params each exposes (`range`, read as `$range`). */
      pages: Record<string, Record<string, string[]>>;
    };

const isNode = (v: unknown): v is SpecNode =>
  !!v && typeof v === 'object' && (v as SpecNode).type === 'element';
/** A lang-core AST value left in props (only `$param` refs are allowed). */
const astKind = (v: unknown) =>
  v && typeof v === 'object' && !Array.isArray(v) && 'k' in v
    ? String(v.k)
    : null;
/** The day ranges a Page offers as its header switch (the valid ones of its `ranges`; none without). */
export function pageRanges(root: SpecNode): number[] {
  const ranges = root.props.ranges;
  return Array.isArray(ranges)
    ? ranges.filter(
        (n): n is number => Number.isInteger(n) && n >= 1 && n <= 3650,
      )
    : [];
}

/** A `:param` of a page path a Table row opens, filled from that row's field (`:truck_id`, `:truck.id`). */
export const rowParam = /:([A-Za-z_][\w.]*)/g;

/** `$range` -> `range` for a param ref, else null. */
export const paramRef = (v: unknown): string | null =>
  v && typeof v === 'object' && 'k' in v && v.k === 'StateRef' && 'n' in v
    ? String(v.n).replace(/^\$/, '')
    : null;

/**
 * The spec gate: a program reaches a preview only with no issues. It must parse completely with 0 errors, 0 unresolved
 * and 0 orphaned statements, have the target's root, read only tables and fields of `schema`, use only the params its
 * slot exposes, and every expression must parse and name only fields its source has.
 */
export function checkSpec(
  src: string,
  schema: SpecSchema,
  target: SpecTarget,
): string[] {
  const issues: string[] = [];
  let result: SpecParse;
  try {
    result = parseSpec(src);
  } catch (e) {
    return [`The program can't be read: ${(e as Error).message}`];
  }
  const { meta, root } = result;
  if (meta.incomplete) issues.push('The program ends mid-statement');
  for (const e of meta.errors)
    if (e.severity !== 'warning')
      issues.push(
        `${e.statementId ? e.statementId + ': ' : ''}${e.message}`.slice(
          0,
          300,
        ),
      );
  for (const n of meta.unresolved) issues.push(`${n} is used but not defined`);
  for (const n of meta.orphaned) issues.push(`${n} is defined but never used`);
  if (!root) return [...issues, 'There is no root statement'];
  let params: string[] = [];
  if (target.kind === 'page') {
    if (root.typeName !== 'Page') issues.push('A page spec has root = Page(…)');
    else if (root.props.ranges != null) {
      const ranges = pageRanges(root);
      const range = root.props.range;
      if (
        !ranges.length ||
        ranges.length !== (root.props.ranges as unknown[]).length
      )
        issues.push('Page ranges are whole days from 1 to 3650 ([7, 30, 90])');
      else if (range != null && !ranges.includes(range as number))
        issues.push(`Page range ${String(range)} is not one of its ranges`);
      else params = ['range'];
    }
  } else if (root.typeName !== 'Blocks') {
    issues.push('Blocks on a page have root = Blocks(page, slot, […])');
  } else {
    const { page, slot } = root.props as { page: string; slot: string };
    const slots = Object.hasOwn(target.pages, page)
      ? target.pages[page]!
      : undefined;
    if (!slots) issues.push(`There is no page "${page}" with slots`);
    else if (!Object.hasOwn(slots, slot))
      issues.push(
        `${page} has no slot "${slot}" (it has ${Object.keys(slots).join(', ')})`,
      );
    else params = slots[slot]!;
  }
  const where = (n: SpecNode) =>
    `${n.statementId ?? n.componentId ?? n.typeName}`;
  const fail = (n: SpecNode, msg: string) => issues.push(`${where(n)}: ${msg}`);
  const tableFields = (n: SpecNode, table: unknown) => {
    const t = String(table);
    if (Object.hasOwn(schema.tables, t)) return schema.tables[t]!;
    fail(n, `there is no table "${t}" you can read`);
    return null;
  };
  const expr = (n: SpecNode, src: unknown, fields: Set<string> | null) => {
    try {
      const e = parseExpr(String(src ?? ''));
      if (fields)
        for (const f of exprFields(e))
          if (!fields.has(f)) fail(n, `"${f}" is not a field here`);
    } catch (e) {
      fail(n, (e as Error).message);
    }
  };
  const field = (n: SpecNode, f: unknown, fields: Set<string> | null) => {
    if (typeof f !== 'string') return;
    const name = f.replace(/^-/, '');
    if (fields && !fields.has(name))
      fail(n, `"${name}" is not a field of its source`);
  };
  const checkWhere = (n: SpecNode, fields: Record<string, string>) => {
    const w = n.props.where;
    if (!w || typeof w !== 'object') return;
    for (const key of Object.keys(w)) {
      const date = key.replace(/_(from|to)$/, '');
      const ok =
        key === 'from' ||
        key === 'to' ||
        // Spec reads are always the viewer's own rows: `mine: true` says so again, nothing else may widen them.
        (key === 'mine' && (w as Record<string, unknown>)[key] === true) ||
        (Object.hasOwn(fields, key) && key !== 'mine') ||
        (date !== key && fields[date] === 'date');
      if (!ok) fail(n, `can't filter on "${key}"`);
    }
  };
  /** The fields a source's rows have (null: unknown after an error, so later checks stay quiet). */
  const sourceFields = (n: unknown): Set<string> | null => {
    if (!isNode(n)) return null;
    const p = n.props;
    switch (n.typeName) {
      case 'Records': {
        const f = tableFields(n, p.table);
        if (!f) return null;
        checkWhere(n, f);
        return new Set(['id', ...Object.keys(f)]);
      }
      case 'Totals': {
        const f = tableFields(n, p.table);
        if (!f) return null;
        checkWhere(n, f);
        if (!Object.hasOwn(f, String(p.by)))
          fail(n, `"${String(p.by)}" is not a field of ${String(p.table)}`);
        return new Set([
          'key',
          'count',
          String(p.by),
          ...Object.keys(f).filter((k) => f[k] === 'number'),
        ]);
      }
      case 'Join': {
        const inner = sourceFields(p.source);
        const f = tableFields(n, p.table);
        field(n, p.on, inner);
        if (!inner || !f) return null;
        const as = String(p.as);
        return new Set([
          ...inner,
          as + '.id',
          ...Object.keys(f).map((k) => as + '.' + k),
        ]);
      }
      case 'Compute': {
        const fields = sourceFields(p.source);
        for (const f of (p.fields as unknown[]) ?? []) {
          if (!isNode(f)) continue;
          expr(f, f.props.expr, fields);
          fields?.add(String(f.props.name));
        }
        return fields;
      }
      case 'Group': {
        const inner = sourceFields(p.source);
        field(n, p.by, inner);
        const out = new Set(['key', 'count', String(p.by)]);
        for (const a of (p.aggs as unknown[]) ?? []) {
          if (!isNode(a)) continue;
          if (a.props.fn !== 'count') expr(a, a.props.expr, inner);
          out.add(String(a.props.name));
        }
        return inner && out;
      }
      case 'Filter': {
        const inner = sourceFields(p.source);
        expr(n, p.expr, inner);
        return inner;
      }
      default:
        fail(n, `${n.typeName} is not a source`);
        return null;
    }
  };
  const visit = (v: unknown, path: string) => {
    if (Array.isArray(v)) return v.forEach((x, i) => visit(x, `${path}/${i}`));
    const param = paramRef(v);
    if (param !== null) {
      if (!params.includes(param))
        issues.push(
          `$${param} at ${path} is not a param of this slot${params.length ? ` (it has ${params.map((p) => '$' + p).join(', ')})` : ''}`,
        );
      return;
    }
    if (astKind(v)) {
      issues.push(`${path}: only literal values and $params are allowed`);
      return;
    }
    if (!v || typeof v !== 'object') return;
    if (!isNode(v)) {
      for (const [k, x] of Object.entries(v)) visit(x, `${path}/${k}`);
      return;
    }
    const p = v.props;
    for (const [k, x] of Object.entries(p)) visit(x, `${where(v)}.${k}`);
    switch (v.typeName) {
      case 'Table': {
        const fields = sourceFields(p.source);
        for (const c of (p.columns as unknown[]) ?? [])
          if (isNode(c)) field(c, c.props.field, fields);
        field(v, p.sort, fields);
        if (isNode(p.highlight))
          field(p.highlight, p.highlight.props.by, fields);
        if (p.open != null) {
          const open = String(p.open);
          const shape = (path: string) => path.replace(rowParam, ':');
          if (!schema.routes?.some((r) => shape(r) === shape(open)))
            fail(v, `"${open}" is not a page path a row can open`);
          for (const m of open.matchAll(rowParam)) field(v, m[1], fields);
        }
        break;
      }
      case 'Chart': {
        const fields = sourceFields(p.source);
        field(v, p.x, fields);
        field(v, p.sort, fields);
        for (const s of (p.series as unknown[]) ?? [])
          if (isNode(s)) field(s, s.props.field, fields);
        break;
      }
      case 'Gauges': {
        const fields = sourceFields(p.source);
        for (const k of ['label', 'value', 'sort'] as const)
          field(v, p[k], fields);
        break;
      }
      case 'Stat':
        expr(v, p.value, sourceFields(p.source));
        break;
    }
  };
  visit(root, 'root');
  return [...new Set(issues)];
}

/** The tables a checked program reads (for the platform's scope and privacy bookkeeping). */
export function specTables(src: string): string[] {
  const out = new Set<string>();
  const visit = (v: unknown) => {
    if (Array.isArray(v)) return v.forEach(visit);
    if (!isNode(v)) return;
    if (typeof v.props.table === 'string') out.add(v.props.table);
    Object.values(v.props).forEach(visit);
  };
  visit(parseSpec(src).root);
  return [...out];
}

const rules = [
  'Answer with the program only: no prose, no markdown fence.',
  "Every block reads its own source. Data comes only from Records and Totals (always the viewer's own rows, as {mine: true} reads in code); derive with Join, Compute, Group and Filter.",
  'Expressions are strings in the expression language of Field: never JavaScript.',
  'Read a page param as $name (only the params the slot lists, or $range on a Page with ranges), as a value or inside text ("last $range days"). Nothing else is dynamic.',
  'A new page that should follow a period switch ("last 7/30/90 days", "like Overview"): Page(title, [...], description, [7, 30, 90], 30) and read $range in its sources.',
  'Rows of a Table open a page with open = one of the listed page paths, each :param a field of the row ("/trucks/:truck_id" on invoice rows, "/trucks/:id" on truck rows).',
  'The ask may carry code details (hooks, {mine: true}, file names, "keep everything else unchanged"): ignore them; a spec only adds what it draws and every read is already the viewer\'s own rows.',
  'Name fields exactly as the tables list them; joined fields as as.field ("truck.name").',
  'Formats: "currency" for money, "percent" for a ratio (0.25 shows as 25%, so never multiply by 100 first), "score" for a 0-100 score, "integer" or "number" for counts and amounts, "date" for dates.',
  'Scores: compute per-row factors, Group them per entity, then Compute a weighted score with norm() (0..1, flip with 1 - norm(x) when lower is better) times 100, and show it with format "score" or Gauges.',
  'If the ask needs something this language cannot do (a form, a write, a modal, a button that changes data, page state the slot does not expose), answer NEEDS_CODE, a colon and a few words why ("NEEDS_CODE: a modal"), and nothing else.',
];
const examples = [
  `root = Blocks("Overview", "top", [sec])
sec = Section("Overpaid per supplier", [chart], "Savings a fair price would have kept, last $range days")
chart = Chart("bar", bySupplier, "supplier", [Series("savings", "Overpaid")], "-savings", 10, "currency")
bySupplier = Totals("invoices", "supplier", null, $range)`,
  `root = Page("Truck scores", [kpis, sec], "Fuel buying per truck")
kpis = Stats([Stat("Overpaid", inv, "sum(savings)", "currency"), Stat("Fills", inv, "count()", "integer")])
sec = Section("Scores", [table])
table = Table(scored, [Column("Truck", "truck.name"), Column("Score", "score", "score"), Column("Overpaid", "overpaid", "currency")], "-score", 12, Highlight(3, "score"))
inv = Compute(Records("invoices", null, 90), [Field("fair", "savings <= 0 ? 1 : 0")])
perTruck = Group(inv, "truck_id", [Agg("overpaid", "sum", "savings"), Agg("gallons", "sum", "gallons"), Agg("fair_gal", "sum", "fair * gallons")])
scored = Join(Compute(perTruck, [Field("per_gal", "overpaid / gallons"), Field("fair_share", "fair_gal / gallons"), Field("score", "round(100 * (2 * (1 - norm(per_gal)) + norm(fair_share)) / 3)")]), "trucks", "truck_id", "truck")`,
];

/** The builder's system prompt for the spec path: the vocabulary, its rules and two examples. */
export const texoSpecPrompt = () =>
  texoSpecLibrary.prompt({
    preamble:
      "You change a business app page by writing a short program in openui-lang, a declarative UI language. Texo draws it with its own components and the viewer's data.",
    additionalRules: rules,
    examples,
    bindings: false,
    builtinFunctions: false,
    toolCalls: false,
  });
