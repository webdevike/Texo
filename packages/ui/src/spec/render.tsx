// Draws a page spec (./lang) with Texo's own components and the app's scoped data hooks. A program still arriving
// draws each statement as it parses; a data block reads only once its whole source has arrived, so it fetches once.
// Every block reads its own source; a failing block shows an alert and the rest of the page still renders.
import {
  Component,
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  BaseAlert,
  BaseAreaChart,
  BaseBadge,
  BaseBarChart,
  BaseGroup,
  BaseLineChart,
  BaseRingProgress,
  BaseSegmentedControl,
  BaseSimpleGrid,
  BaseSkeleton,
  BaseStack,
  BaseText,
} from '../components';
import { useTexoChartColors } from '../business/charts';
import { formatTexoValue, type TexoFormat } from '../business/format';
import { TexoPageShell, TexoSection } from '../business/texo-page';
import { TexoKpiRow } from '../business/texo-stat';
import {
  TexoTableView,
  type TexoTableViewColumn,
} from '../business/texo-table-view';
import { evaluate, parseExpr, readPath, type Row } from './expr';
import {
  pageRanges,
  paramRef,
  rowParam,
  streamSpec,
  type SpecNode,
} from './lang';

/** A read through the app's data door (`useRows`/`useSum` of its generated API module). */
export type TexoSpecResult = {
  data?: readonly object[] | undefined;
  loading: boolean;
  error?: string | null;
};
/**
 * The app's scoped data hooks (`useRows`, `useSum` of its generated API module, whose table names are narrower than
 * `string`: hence methods). Spec reads always add `mine: true`.
 */
export type TexoSpecData = {
  useRows(
    table: string,
    query?: Record<string, string | number | boolean | undefined>,
  ): TexoSpecResult;
  useSum(
    table: string,
    by: string,
    query?: Record<string, string | number | boolean | undefined>,
  ): TexoSpecResult;
  /** The app's `useNavigate`: where a Table row opens its page. */
  useNavigate(): (to: string) => void;
};
type Params = Record<string, unknown>;
const DataContext = createContext<TexoSpecData | null>(null);

const isNode = (v: unknown): v is SpecNode =>
  !!v && typeof v === 'object' && 'type' in v && v.type === 'element';
const nodes = (v: unknown): SpecNode[] =>
  Array.isArray(v) ? v.filter(isNode) : [];
const str = (v: unknown) => (typeof v === 'string' ? v : undefined);
const numOr = (v: unknown) => (typeof v === 'number' ? v : undefined);

/**
 * The tree with each `$param` replaced by the host page's value (also inside text: "last $range days"); any other
 * expression left by the parser is dropped.
 */
function withParams(v: unknown, params: Params): unknown {
  if (Array.isArray(v)) return v.map((x) => withParams(x, params));
  if (typeof v === 'string')
    return v.replace(/\$([A-Za-z_]\w*)/g, (m, name: string) =>
      Object.hasOwn(params, name) ? String(params[name]) : m,
    );
  if (!v || typeof v !== 'object') return v;
  const p = paramRef(v);
  if (p !== null) return Object.hasOwn(params, p) ? params[p] : undefined;
  if ('k' in v) return undefined;
  return Object.fromEntries(
    Object.entries(v).map(([k, x]) => [k, withParams(x, params)]),
  );
}
/** True once a node and everything under it has arrived. */
const complete = (v: unknown): boolean =>
  Array.isArray(v)
    ? v.every(complete)
    : isNode(v)
      ? !v.partial && Object.values(v.props).every(complete)
      : true;

// ---- sources ----
type Query = Record<string, string | number | boolean>;
type Fetch =
  | { kind: 'rows'; table: string; query: Query }
  | {
      kind: 'sum';
      table: string;
      by: string;
      query: Query;
    };
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const queryOf = (p: Record<string, unknown>) => {
  const q: Query = {};
  const where = p.where;
  if (where && typeof where === 'object')
    for (const [k, v] of Object.entries(where))
      if (['string', 'number', 'boolean'].includes(typeof v)) q[k] = v;
  const days = Number(p.lastDays);
  if (p.lastDays != null && Number.isFinite(days) && days > 0)
    q.from = iso(Date.now() - days * 864e5);
  return { ...q, mine: true };
};
/** The reads a source needs, in a fixed order for its shape (the hooks a block calls). */
function fetches(n: SpecNode, out: Fetch[] = []): Fetch[] {
  const p = n.props;
  if (n.typeName === 'Records')
    out.push({ kind: 'rows', table: String(p.table), query: queryOf(p) });
  else if (n.typeName === 'Totals')
    out.push({
      kind: 'sum',
      table: String(p.table),
      by: String(p.by),
      query: queryOf(p),
    });
  else {
    if (isNode(p.source)) fetches(p.source, out);
    if (n.typeName === 'Join')
      out.push({
        kind: 'rows',
        table: String(p.table),
        query: { mine: true },
      });
  }
  return out;
}

/** Adds computed fields in order; a later field may read an earlier one. */
function compute(rows: Row[], fields: SpecNode[]): Row[] {
  for (const f of fields) {
    const name = str(f.props.name);
    if (!name) continue;
    const e = parseExpr(String(f.props.expr ?? ''));
    const set = rows,
      cache = new WeakMap();
    rows = set.map((r) => ({ ...r, [name]: evaluate(e, r, set, cache) }));
  }
  return rows;
}
/** One row per value of `by`: key, count, the by field and each Agg over the group's rows. */
export function groupRows(
  rows: readonly Row[],
  by: string,
  aggs: { name: string; fn: string; expr?: string }[],
): Row[] {
  const groups = new Map<unknown, Row[]>();
  for (const r of rows) {
    const k = readPath(r, by);
    const g = groups.get(k);
    if (g) g.push(r);
    else groups.set(k, [r]);
  }
  const parsed = aggs.map((a) => ({
    ...a,
    e: a.fn === 'count' ? null : parseExpr(a.expr ?? '0'),
  }));
  return [...groups].map(([key, g]) => {
    const out: Row = {
      key: key as string | number,
      count: g.length,
      [by]: key,
    };
    for (const a of parsed) {
      if (!a.e) {
        out[a.name] = g.length;
        continue;
      }
      const vals = g.map((r) => Number(evaluate(a.e!, r, g)) || 0);
      const total = vals.reduce((s, v) => s + v, 0);
      out[a.name] =
        a.fn === 'sum'
          ? total
          : a.fn === 'avg'
            ? total / vals.length
            : a.fn === 'min'
              ? Math.min(...vals)
              : Math.max(...vals);
    }
    return out;
  });
}
/** A source's rows from its reads (`reads` in `fetches` order; consumed from the front). */
export function deriveRows(n: SpecNode, reads: (readonly object[])[]): Row[] {
  const p = n.props;
  switch (n.typeName) {
    case 'Records':
    case 'Totals':
      return [...((reads.shift() ?? []) as Row[])];
    case 'Join': {
      const inner = isNode(p.source) ? deriveRows(p.source, reads) : [];
      const byId = new Map(
        ((reads.shift() ?? []) as Row[]).map((r) => [String(r.id), r]),
      );
      const on = String(p.on),
        as = String(p.as);
      return inner.map((r) => ({
        ...r,
        [as]: byId.get(String(readPath(r, on) ?? r.key)),
      }));
    }
    case 'Compute':
      return compute(
        isNode(p.source) ? deriveRows(p.source, reads) : [],
        nodes(p.fields),
      );
    case 'Group':
      return groupRows(
        isNode(p.source) ? deriveRows(p.source, reads) : [],
        String(p.by),
        nodes(p.aggs).map((a) => ({
          name: String(a.props.name),
          fn: String(a.props.fn),
          expr: str(a.props.expr),
        })),
      );
    case 'Filter': {
      const rows = isNode(p.source) ? deriveRows(p.source, reads) : [];
      const e = parseExpr(String(p.expr ?? 'true'));
      const cache = new WeakMap();
      return rows.filter((r) => evaluate(e, r, rows, cache));
    }
    default:
      return [];
  }
}

type Derived = { rows: Row[]; loading: boolean; error: string | null };
/** Calls one hook per read; its caller keys it by the reads, so the hook order never changes in place. */
function Reads({
  sources,
  plan,
  render,
}: {
  sources: SpecNode[];
  plan: Fetch[][];
  render: (results: Derived[]) => ReactNode;
}) {
  const data = useContext(DataContext)!;
  const results = plan.map((fs) =>
    fs.map((f) =>
      f.kind === 'rows'
        ? data.useRows(f.table, f.query)
        : data.useSum(f.table, f.by, f.query),
    ),
  );
  const key = JSON.stringify(sources.map((s) => s.props));
  const derived = useMemo(
    () =>
      results.map((rs, i): Derived => {
        const error = rs.find((r) => r.error)?.error ?? null;
        const loading = rs.some((r) => r.loading);
        if (loading || error) return { rows: [], loading, error };
        return {
          rows: deriveRows(
            sources[i]!,
            rs.map((r) => r.data ?? []),
          ),
          loading: false,
          error: null,
        };
      }),
    [
      key,
      ...results.flat().map((r) => r.data),
      ...results.flat().map((r) => r.loading),
    ],
  );
  return render(derived);
}
/** Reads `sources` once each has fully arrived, then draws `render` with their rows. */
function DataBlock({
  sources,
  render,
}: {
  sources: unknown[];
  render: (results: Derived[]) => ReactNode;
}) {
  const ready = sources.every((s) => isNode(s) && complete(s));
  if (!ready) return <BaseSkeleton h={120} radius="md" />;
  const list = sources as SpecNode[];
  const plan = list.map((s) => fetches(s));
  return (
    <Reads
      key={JSON.stringify(plan)}
      sources={list}
      plan={plan}
      render={render}
    />
  );
}

class BlockBoundary extends Component<
  { children: ReactNode },
  { error: string | null }
> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: unknown) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
  render() {
    return this.state.error ? (
      <BaseAlert color="red" title="This block can't render">
        {this.state.error}
      </BaseAlert>
    ) : (
      this.props.children
    );
  }
}

// ---- blocks ----
const sorted = (rows: Row[], sort?: unknown, limit?: unknown) => {
  const s = str(sort) ?? '';
  const key = s.replace(/^-/, ''),
    dir = s.startsWith('-') ? -1 : 1;
  const out = key
    ? [...rows].sort((a, b) => {
        const x = readPath(a, key),
          y = readPath(b, key);
        return typeof x === 'number' && typeof y === 'number'
          ? (x - y) * dir
          : String(x ?? '').localeCompare(String(y ?? '')) * dir;
      })
    : rows;
  return typeof limit === 'number' ? out.slice(0, Math.max(0, limit)) : out;
};
const fmt = (v: unknown) =>
  v === 'score' ? 'integer' : ((str(v) as TexoFormat | undefined) ?? undefined);

/** A 0-100 score: a small ring and the number. */
function ScoreCell({ value }: { value: unknown }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <BaseGroup gap={6} wrap="nowrap" justify="flex-end">
      <BaseRingProgress
        size={26}
        thickness={3}
        roundCaps
        sections={[
          { value: v, color: v >= 67 ? 'teal' : v >= 34 ? 'yellow' : 'red' },
        ]}
      />
      <BaseText size="sm" fw={500}>
        {Math.round(v)}
      </BaseText>
    </BaseGroup>
  );
}

function SpecTable({ p, r }: { p: Record<string, unknown>; r: Derived }) {
  const navigate = useContext(DataContext)!.useNavigate();
  const open = str(p.open);
  const cols = nodes(p.columns).filter((c) => str(c.props.field));
  const hl = isNode(p.highlight) ? p.highlight : null;
  const rows = sorted(r.rows, p.sort, p.limit);
  const top = new Set<Row>(
    hl && str(hl.props.by) && numOr(hl.props.top)
      ? sorted(rows, '-' + String(hl.props.by), hl.props.top)
      : [],
  );
  type Flat = Row & { id: string | number; __row: Row };
  const flat: Flat[] = rows.map((row, i) => {
    const f: Flat = { id: i, __row: row };
    cols.forEach((c, j) => (f['c' + j] = readPath(row, String(c.props.field))));
    return f;
  });
  const columns: TexoTableViewColumn<Flat>[] = cols.map((c, j) => {
    const key = 'c' + j;
    const format =
      fmt(c.props.format) ??
      (typeof flat[0]?.[key] === 'number' ? 'number' : 'text');
    const label = String(c.props.label ?? '');
    if (c.props.format === 'score')
      return {
        key,
        label,
        format: 'number',
        render: (row) => <ScoreCell value={row[key]} />,
      };
    if (j === 0 && top.size)
      return {
        key,
        label,
        format,
        render: (row) => (
          <BaseGroup gap="xs" wrap="nowrap">
            <BaseText size="sm" fw={top.has(row.__row) ? 600 : undefined}>
              {formatTexoValue(row[key], format)}
            </BaseText>
            {top.has(row.__row) && (
              <BaseBadge size="sm" variant="light" style={{ flexShrink: 0 }}>
                {str(hl?.props.label) ?? `Top ${String(hl?.props.top)}`}
              </BaseBadge>
            )}
          </BaseGroup>
        ),
      };
    return { key, label, format };
  });
  return (
    <TexoTableView
      rows={flat}
      columns={columns}
      loading={r.loading}
      error={r.error}
      hideableColumns={false}
      onRowClick={
        open
          ? (row) =>
              navigate(
                open.replace(rowParam, (_, f: string) =>
                  encodeURIComponent(String(readPath(row.__row, f) ?? '')),
                ),
              )
          : undefined
      }
    />
  );
}

/** A calendar day on a chart axis, as Texo's own charts write it ("Nov 18"). */
const axisDay = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

function SpecChart({ p, r }: { p: Record<string, unknown>; r: Derived }) {
  const colors = useTexoChartColors();
  const series = nodes(p.series).filter((s) => str(s.props.field));
  const format = fmt(p.format) ?? 'number';
  const unit = str(p.unit);
  const valueFormatter = (v: number) =>
    formatTexoValue(v, format, {
      digits: format === 'currency' ? 0 : undefined,
    }) + (unit ? ' ' + unit : '');
  if (r.loading) return <BaseSkeleton h={260} radius="md" />;
  if (r.error)
    return (
      <BaseAlert color="red" title="Couldn't load this chart">
        {r.error}
      </BaseAlert>
    );
  const data = sorted(r.rows, p.sort, p.limit).map((row) => {
    const x = readPath(row, String(p.x));
    const o: Record<string, string | number> = {
      x:
        typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)
          ? axisDay.format(new Date(x + 'T00:00:00Z'))
          : formatTexoValue(x, 'text'),
    };
    series.forEach(
      (s, j) =>
        (o['s' + j] = Number(readPath(row, String(s.props.field))) || 0),
    );
    return o;
  });
  const s = series.map((x, j) => ({
    name: 's' + j,
    label: String(x.props.label ?? ''),
    color: colors[j % colors.length]!,
  }));
  const props = {
    h: 260,
    data,
    dataKey: 'x',
    series: s,
    withLegend: s.length > 1,
    valueFormatter,
  };
  return p.kind === 'line' ? (
    <BaseLineChart {...props} />
  ) : p.kind === 'area' ? (
    <BaseAreaChart {...props} />
  ) : (
    <BaseBarChart {...props} />
  );
}

function SpecGauges({ p, r }: { p: Record<string, unknown>; r: Derived }) {
  if (r.loading) return <BaseSkeleton h={140} radius="md" />;
  const rows = sorted(r.rows, p.sort ?? '-' + String(p.value), p.limit ?? 3);
  return (
    <BaseSimpleGrid
      cols={{ base: 2, sm: Math.min(4, rows.length || 1) }}
      spacing="lg"
    >
      {rows.map((row, i) => {
        const v = Math.max(
          0,
          Math.min(100, Number(readPath(row, String(p.value))) || 0),
        );
        return (
          <BaseStack key={i} align="center" gap={4}>
            <BaseRingProgress
              size={96}
              thickness={8}
              roundCaps
              sections={[
                {
                  value: v,
                  color: v >= 67 ? 'teal' : v >= 34 ? 'yellow' : 'red',
                },
              ]}
              label={
                <BaseText ta="center" fw={600}>
                  {Math.round(v)}
                </BaseText>
              }
            />
            <BaseText size="sm" fw={500} ta="center">
              {formatTexoValue(readPath(row, String(p.label)), 'text')}
            </BaseText>
          </BaseStack>
        );
      })}
    </BaseSimpleGrid>
  );
}

function SpecStats({ items }: { items: SpecNode[] }) {
  const ok = items.filter((n) => str(n.props.value));
  return (
    <DataBlock
      sources={ok.map((n) => n.props.source)}
      render={(rs) => (
        <TexoKpiRow
          loading={rs.some((r) => r.loading)}
          items={ok.map((n, i) => {
            const rows = rs[i]!.rows;
            const format = fmt(n.props.format) ?? 'number';
            return {
              label: String(n.props.label ?? ''),
              value: Number(
                evaluate(parseExpr(String(n.props.value)), rows[0] ?? {}, rows),
              ),
              format:
                format === 'text' || format === 'date' ? 'number' : format,
            };
          })}
        />
      )}
    />
  );
}

/** Draws one node of a (possibly partial) program. */
function SpecNodeView({ node }: { node: unknown }): ReactNode {
  if (Array.isArray(node))
    return node.map((n, i) => <SpecNodeView key={i} node={n} />);
  if (!isNode(node)) return null;
  const p = node.props;
  const kids = <SpecNodeView node={p.children} />;
  switch (node.typeName) {
    case 'Page':
      return (
        <TexoPageShell
          title={String(p.title ?? '')}
          description={str(p.description)}
          actions={<RangeSwitch />}
        >
          {kids}
        </TexoPageShell>
      );
    case 'Blocks':
      return <BaseStack gap="lg">{kids}</BaseStack>;
    case 'Section':
      return (
        <TexoSection
          title={String(p.title ?? '')}
          description={str(p.description)}
        >
          <BaseStack gap="md">{kids}</BaseStack>
        </TexoSection>
      );
    case 'Grid':
      return (
        <BaseSimpleGrid
          cols={{
            base: 1,
            md: Math.max(1, Math.min(4, numOr(p.columns) ?? 2)),
          }}
          spacing="lg"
        >
          {kids}
        </BaseSimpleGrid>
      );
    case 'Text':
      return (
        <BaseText size="sm" c={p.tone === 'dimmed' ? 'dimmed' : undefined}>
          {String(p.text ?? '')}
        </BaseText>
      );
    case 'Stats':
      return (
        <BlockBoundary>
          <SpecStats items={nodes(p.items)} />
        </BlockBoundary>
      );
    case 'Table':
    case 'Chart':
    case 'Gauges': {
      const View =
        node.typeName === 'Table'
          ? SpecTable
          : node.typeName === 'Chart'
            ? SpecChart
            : SpecGauges;
      return (
        <BlockBoundary>
          <DataBlock
            sources={[p.source]}
            render={([r]) => <View p={p} r={r!} />}
          />
        </BlockBoundary>
      );
    }
    default:
      return null;
  }
}

export type TexoSpecProps = {
  /** The program, whole or as much as has arrived. */
  spec: string;
  /** True while the program is still arriving. */
  streaming?: boolean;
  data: TexoSpecData;
  /** The host page's params, read as `$name`. */
  params?: Params;
};
type Range = { ranges: number[]; range: number; set(days: number): void };
const RangeContext = createContext<Range | null>(null);
/** A Page's day-range switch (its `ranges`), in its header; the chosen one is the blocks' `$range`. */
function RangeSwitch() {
  const r = useContext(RangeContext);
  if (!r) return null;
  return (
    <BaseSegmentedControl
      size="xs"
      data={r.ranges.map((n) => ({ value: String(n), label: `${n} days` }))}
      value={String(r.range)}
      onChange={(v) => r.set(Number(v))}
      aria-label="Date range"
    />
  );
}

/** Renders a page spec with the app's data hooks. Pass only a program `checkSpec` accepted, or one still streaming. */
export function TexoSpec({
  spec,
  streaming,
  data,
  params = {},
}: TexoSpecProps) {
  const parser = useMemo(() => streamSpec(), []);
  const root = parser.set(spec, !streaming).root;
  const [picked, setPicked] = useState<number>();
  const ranges = root?.typeName === 'Page' ? pageRanges(root) : [];
  const first = root?.props.range;
  const range = ranges.length
    ? picked !== undefined && ranges.includes(picked)
      ? picked
      : ranges.includes(first as number)
        ? (first as number)
        : ranges[0]!
    : undefined;
  const all = range === undefined ? params : { ...params, range };
  const tree = useMemo(
    () => withParams(root, all),
    [root, JSON.stringify(all)],
  );
  const switcher = useMemo(
    () => (range === undefined ? null : { ranges, range, set: setPicked }),
    [JSON.stringify(ranges), range],
  );
  return (
    <DataContext.Provider value={data}>
      <RangeContext.Provider value={switcher}>
        <SpecNodeView node={tree} />
      </RangeContext.Provider>
    </DataContext.Provider>
  );
}

type Slots = { specs: Record<string, string>; data: TexoSpecData };
const SlotsContext = createContext<Slots | null>(null);
/** The specs of the page on screen by slot name, with the app's data hooks (the platform provides it per page). */
export function TexoSpecSlots({
  specs,
  data,
  children,
}: Slots & { children: ReactNode }) {
  const value = useMemo(() => ({ specs, data }), [specs, data]);
  return (
    <SlotsContext.Provider value={value}>{children}</SlotsContext.Provider>
  );
}
/**
 * Where blocks a user asked for land on a base page: `<TexoSpecSlot name="after-chart" params={{ range: days }} />`.
 * Renders nothing until the viewer's layer has a spec for this slot. `params` are what the blocks may read (`$range`).
 */
export function TexoSpecSlot({
  name,
  params,
}: {
  name: string;
  params?: Params;
}) {
  const slots = useContext(SlotsContext);
  const spec = slots?.specs[name];
  if (!slots || !spec) return null;
  return <TexoSpec spec={spec} data={slots.data} params={params} />;
}
