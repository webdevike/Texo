// SPIKE (spike/page-spec): a Texo page written as a short OpenUI Lang spec instead of TSX, rendered with Texo's own
// components by the upstream OpenUI renderer (@openuidev/react-lang: its parser streams, so the page draws each
// statement as it arrives). Data only through the app's scoped hooks (`useRows`/`useSum`, passed in), computed fields
// only through the expression language in ./expr (no JS). Nothing else can run: unknown components are dropped.
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import {
  createLibrary,
  defineComponent,
  Renderer,
} from '@openuidev/react-lang';
import { z } from 'zod/v4';
import {
  BaseBarChart,
  BaseLineChart,
  BaseSimpleGrid,
  BaseStack,
  BaseText,
  BaseBadge,
  BaseGroup,
  BaseAlert,
} from '../components';
import { TexoPageShell, TexoSection } from '../business/texo-page';
import { TexoKpiRow } from '../business/texo-stat';
import {
  TexoTableView,
  type TexoTableViewColumn,
} from '../business/texo-table-view';
import type { TexoFormat } from '../business/format';
import { useTexoChartColors } from '../business';
import { evaluate, parseExpr, type Row } from './expr';

type Result = { data?: Row[]; loading?: boolean; error?: unknown };
/** The app's data door, as the page passes it (`useRows`, `useSum` from its generated API module). */
export type TexoSpecData = {
  useRows: (table: string, query?: Record<string, unknown>) => Result;
  useSum: (
    table: string,
    by: string | string[],
    query?: Record<string, unknown>,
  ) => Result;
};
const DataContext = createContext<TexoSpecData | null>(null);

// ---- sources: data nodes, never rendered; a consumer reads them with useSource ----
type Node =
  | { typeName: string; props: Record<string, unknown> }
  | null
  | undefined;
const filter = z
  .record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
  .optional();
const Records = defineComponent({
  name: 'Records',
  description:
    "Rows of a table in the viewer's scope. lastDays bounds the table's first date field to the last N days.",
  props: z.object({
    table: z.string(),
    where: filter.describe('equality on fields, or <date>_from/<date>_to'),
    lastDays: z.number().optional(),
  }),
  component: () => null,
});
const Totals = defineComponent({
  name: 'Totals',
  description:
    'One row per group: {key, count, <group field>, <sum of every numeric and computed field>}.',
  props: z.object({
    table: z.string(),
    by: z.string().describe('group field, e.g. "truck_id"'),
    where: filter,
    lastDays: z.number().optional(),
  }),
  component: () => null,
});
const Join = defineComponent({
  name: 'Join',
  description:
    'Adds the referenced row of `table` to each row under `as` (Join(src, "trucks", "truck_id", "truck") -> truck.name).',
  props: z.object({
    source: z.any(),
    table: z.string(),
    on: z.string(),
    as: z.string(),
  }),
  component: () => null,
});
const Field = defineComponent({
  name: 'Field',
  description:
    'A computed field: name and an expression over the row (fields, + - * / , round, abs, clamp, a ? b : c) and over the whole set (sum, avg, min, max, count(), norm(x) = 0..1 within the set, rank(x) = 1 for the largest).',
  props: z.object({ name: z.string(), expr: z.string() }),
  component: () => null,
});
const Compute = defineComponent({
  name: 'Compute',
  description:
    'The source with computed fields added in order (a later field may use an earlier one).',
  props: z.object({ source: z.any(), fields: z.array(Field.ref) }),
  component: () => null,
});

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const queryOf = (p: Record<string, unknown>) => ({
  mine: true,
  ...((p.where as object) ?? {}),
  ...(typeof p.lastDays === 'number'
    ? { from: iso(Date.now() - p.lastDays * 864e5) }
    : {}),
});

/** A source node's rows, through the app's hooks. Hook order follows the node's shape; the caller keys by it. */
function useSource(node: Node): Result {
  const data = useContext(DataContext)!;
  const p = node?.props ?? {};
  switch (node?.typeName) {
    case 'Records':
      return data.useRows(String(p.table), queryOf(p));
    case 'Totals':
      return data.useSum(String(p.table), String(p.by), queryOf(p));
    case 'Join': {
      const inner = useSource(p.source as Node);
      const ref = data.useRows(String(p.table), { mine: true });
      return useMemo(() => {
        const byId = new Map((ref.data ?? []).map((r) => [String(r.id), r]));
        return {
          ...inner,
          loading: inner.loading || ref.loading,
          data: inner.data?.map((r) => ({
            ...r,
            [String(p.as)]: byId.get(String(r[String(p.on)] ?? r.key)),
          })),
        };
      }, [inner, ref, p.as, p.on]);
    }
    case 'Compute': {
      const inner = useSource(p.source as Node);
      const fields = (p.fields as Node[]) ?? [];
      return useMemo(() => {
        let rows = inner.data ?? [];
        for (const f of fields) {
          const name = String(f?.props.name ?? '');
          if (!name || typeof f?.props.expr !== 'string') continue;
          const e = parseExpr(f.props.expr);
          const before = rows;
          const cache = new WeakMap();
          rows = before.map((r) => ({
            ...r,
            [name]: evaluate(e, r, before, cache),
          }));
        }
        return { ...inner, data: rows };
      }, [inner, JSON.stringify(fields)]);
    }
    default:
      return { loading: true };
  }
}
const shape = (n: Node): string =>
  !n
    ? ''
    : n.typeName +
      '(' +
      ['source'].map((k) => shape(n.props[k] as Node)).join() +
      ')';

/** Catches a bad expression or data error inside one block; the rest of the page still renders. */
function Guarded({
  node,
  children,
}: {
  node: Node;
  children: (r: Result) => ReactNode;
}) {
  return <SourceBlock key={shape(node)} node={node} render={children} />;
}
function SourceBlock({
  node,
  render,
}: {
  node: Node;
  render: (r: Result) => ReactNode;
}) {
  try {
    return <>{render(useSource(node))}</>;
  } catch (e) {
    return (
      <BaseAlert color="red" title="This block can't render">
        {(e as Error).message}
      </BaseAlert>
    );
  }
}

// ---- layout and display ----
const format = z
  .enum(['text', 'number', 'integer', 'currency', 'percent', 'date'])
  .optional();
const Page = defineComponent({
  name: 'Page',
  description: 'A whole page: title, one-line description, then its blocks.',
  props: z.object({
    title: z.string(),
    children: z.array(z.any()),
    description: z.string().optional(),
  }),
  component: ({ props, renderNode }) => (
    <TexoPageShell title={props.title} description={props.description}>
      {renderNode(props.children)}
    </TexoPageShell>
  ),
});
const Add = defineComponent({
  name: 'Add',
  description:
    'Blocks added to an existing page (the page keeps everything it has): `page` is its file name, `at` "top" or "bottom".',
  props: z.object({
    page: z.string(),
    children: z.array(z.any()),
    at: z.enum(['top', 'bottom']).optional(),
  }),
  component: ({ props, renderNode }) => (
    <BaseStack gap="lg">{renderNode(props.children)}</BaseStack>
  ),
});
const Section = defineComponent({
  name: 'Section',
  description: 'A titled block holding one chart, table or stat row.',
  props: z.object({
    title: z.string(),
    children: z.array(z.any()),
    description: z.string().optional(),
  }),
  component: ({ props, renderNode }) => (
    <TexoSection title={props.title} description={props.description}>
      <BaseStack gap="md">{renderNode(props.children)}</BaseStack>
    </TexoSection>
  ),
});
const Grid = defineComponent({
  name: 'Grid',
  description: 'Blocks side by side (columns 1-4).',
  props: z.object({
    children: z.array(z.any()),
    columns: z.number().optional(),
  }),
  component: ({ props, renderNode }) => (
    <BaseSimpleGrid cols={{ base: 1, md: props.columns ?? 2 }} spacing="lg">
      {renderNode(props.children)}
    </BaseSimpleGrid>
  ),
});
const Text = defineComponent({
  name: 'Text',
  description: 'A line of copy; tone "dimmed" for secondary text.',
  props: z.object({
    text: z.string(),
    tone: z.enum(['default', 'dimmed']).optional(),
  }),
  component: ({ props }) => (
    <BaseText size="sm" c={props.tone === 'dimmed' ? 'dimmed' : undefined}>
      {props.text}
    </BaseText>
  ),
});
const Stat = defineComponent({
  name: 'Stat',
  description:
    'One headline number: an aggregate expression over the source (e.g. "sum(savings)").',
  props: z.object({
    label: z.string(),
    source: z.any(),
    value: z.string(),
    format,
  }),
  component: () => null,
});
const Stats = defineComponent({
  name: 'Stats',
  description: 'A row of 2-6 Stat on one surface.',
  props: z.object({ items: z.array(Stat.ref) }),
  component: ({ props }) => {
    const items = ((props.items as Node[]) ?? []).filter(
      (n) => n?.props.source && n.props.value,
    );
    return (
      <StatsRow
        key={items.map((n) => shape(n?.props.source as Node)).join()}
        items={items}
      />
    );
  },
});
/** Hooks per item: the caller keys this by the items' source shapes, so the hook order never changes in place. */
function StatsRow({ items }: { items: Node[] }) {
  const results = items.map((n) => useSource(n?.props.source as Node));
  return (
    <TexoKpiRow
      loading={results.some((r) => r.loading)}
      items={items.map((n, i) => {
        const rows = results[i]!.data ?? [];
        return {
          label: String(n?.props.label ?? ''),
          value: Number(
            evaluate(parseExpr(String(n?.props.value)), rows[0] ?? {}, rows),
          ),
          format: (n?.props.format as 'number') ?? 'number',
        };
      })}
    />
  );
}

const Highlight = defineComponent({
  name: 'Highlight',
  description:
    'Marks the top N rows by a field with a badge (label default "Top N").',
  props: z.object({
    top: z.number(),
    by: z.string(),
    label: z.string().optional(),
  }),
  component: () => null,
});
const Column = defineComponent({
  name: 'Column',
  description:
    'A table column: label, then a field of the row (computed and joined fields too, e.g. "truck.name").',
  props: z.object({ label: z.string(), field: z.string(), format }),
  component: () => null,
});
const Table = defineComponent({
  name: 'Table',
  description:
    'A sortable table of the source. sort "-score" = descending; limit = at most N rows.',
  props: z.object({
    source: z.any(),
    columns: z.array(Column.ref),
    sort: z.string().optional(),
    limit: z.number().optional(),
    highlight: (Highlight.ref as unknown as z.ZodType).optional(),
  }),
  component: ({ props }) => (
    <Guarded node={props.source as Node}>
      {(r) => <SpecTable result={r} props={props as Record<string, unknown>} />}
    </Guarded>
  ),
});
const sorted = (rows: Row[], sort?: unknown, limit?: unknown) => {
  const s = typeof sort === 'string' ? sort : '';
  const key = s.replace(/^-/, ''),
    dir = s.startsWith('-') ? -1 : 1;
  const out = key
    ? [...rows].sort(
        (a, b) => (Number(a[key] ?? 0) - Number(b[key] ?? 0)) * dir || 0,
      )
    : rows;
  return typeof limit === 'number' ? out.slice(0, limit) : out;
};
const get = (row: Row, path: string) =>
  path
    .split('.')
    .reduce<unknown>(
      (o, k) => (o && typeof o === 'object' ? (o as Row)[k] : undefined),
      row,
    );
function SpecTable({
  result,
  props,
}: {
  result: Result;
  props: Record<string, unknown>;
}) {
  const cols = ((props.columns as Node[]) ?? []).filter((c) => c?.props.field);
  const hl = props.highlight as Node;
  const rows = sorted(result.data ?? [], props.sort, props.limit).map(
    (r, i) => {
      const flat: Row & { id: string | number } = {
        id: (r.id as number) ?? String(r.key ?? i),
      };
      cols.forEach((c, j) => (flat['c' + j] = get(r, String(c!.props.field))));
      return Object.assign(flat, { __row: r });
    },
  );
  const top = new Set<unknown>();
  if (hl?.props.by && typeof hl.props.top === 'number')
    for (const r of sorted(
      rows.map((x) => x.__row),
      '-' + String(hl.props.by),
      hl.props.top,
    ))
      top.add(r);
  const columns: TexoTableViewColumn<Row & { id: string | number }>[] =
    cols.map((c, j) => ({
      key: 'c' + j,
      label: String(c!.props.label),
      format:
        (c!.props.format as TexoFormat) ??
        (typeof rows[0]?.['c' + j] === 'number' ? 'number' : 'text'),
      ...(j === 0 && top.size
        ? {
            render: (row) => (
              <BaseGroup gap="xs" wrap="nowrap">
                <BaseText size="sm" fw={top.has(row.__row) ? 600 : undefined}>
                  {String(row['c0'] ?? '')}
                </BaseText>
                {top.has(row.__row) && (
                  <BaseBadge size="sm" variant="light">
                    {String(hl!.props.label ?? `Top ${String(hl!.props.top)}`)}
                  </BaseBadge>
                )}
              </BaseGroup>
            ),
          }
        : {}),
    }));
  return (
    <TexoTableView
      rows={rows}
      columns={columns}
      loading={result.loading}
      error={result.error}
      hideableColumns={false}
    />
  );
}

const Series = defineComponent({
  name: 'Series',
  description:
    'One series of a chart: a numeric field of the row and its label.',
  props: z.object({ field: z.string(), label: z.string() }),
  component: () => null,
});
const Chart = defineComponent({
  name: 'Chart',
  description:
    'A bar or line chart of the source: x is the category field (e.g. "truck.name" or "date").',
  props: z.object({
    kind: z.enum(['bar', 'line']),
    source: z.any(),
    x: z.string(),
    series: z.array(Series.ref),
    sort: z.string().optional(),
    limit: z.number().optional(),
  }),
  component: ({ props }) => (
    <Guarded node={props.source as Node}>
      {(r) => <SpecChart result={r} props={props as Record<string, unknown>} />}
    </Guarded>
  ),
});
function SpecChart({
  result,
  props,
}: {
  result: Result;
  props: Record<string, unknown>;
}) {
  const colors = useTexoChartColors();
  const series = ((props.series as Node[]) ?? []).filter((s) => s?.props.field);
  const data = sorted(result.data ?? [], props.sort, props.limit).map((r) => {
    const o: Row = { x: String(get(r, String(props.x)) ?? '') };
    series.forEach(
      (s, j) => (o['s' + j] = Number(get(r, String(s!.props.field)) ?? 0)),
    );
    return o;
  });
  const s = series.map((x, j) => ({
    name: 's' + j,
    label: String(x!.props.label),
    color: colors[j % colors.length]!,
  }));
  if (result.loading)
    return (
      <BaseText c="dimmed" size="sm">
        Loading…
      </BaseText>
    );
  const C = props.kind === 'line' ? BaseLineChart : BaseBarChart;
  return (
    <C h={260} data={data} dataKey="x" series={s} withLegend={s.length > 1} />
  );
}

export const texoSpecLibrary = createLibrary({
  root: 'Page',
  components: [
    Page,
    Add,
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
    Records,
    Totals,
    Join,
    Compute,
    Field,
  ],
});

/** Renders a spec (complete or a stream prefix) with the app's data hooks. */
export function TexoSpec({
  spec,
  streaming,
  data,
}: {
  spec: string;
  streaming?: boolean;
  data: TexoSpecData;
}) {
  return (
    <DataContext.Provider value={data}>
      <Renderer
        response={spec}
        library={texoSpecLibrary}
        isStreaming={streaming}
      />
    </DataContext.Provider>
  );
}
