import {
  BaseAreaChart,
  BaseGrid,
  BaseSegmentedControl,
  BaseSkeleton,
  TexoErrorState,
  TexoItemList,
  TexoKpiRow,
  TexoPageShell,
  TexoSection,
  TexoTableView,
  formatTexoValue,
  useTexoChartColors,
  TexoSpec,
} from '@texo/ui';
import type { TexoTableViewColumn } from '@texo/ui';
import { useSetState } from '@mantine/hooks';
import {
  fairMargin,
  href,
  useMe,
  useNavigate,
  useRows,
  useSum,
  useSearchParam,
} from '@fuel/api';
import type { Invoice } from '@fuel/api';

const DAY_MS = 24 * 60 * 60 * 1000;
const ranges = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
];

const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const usd = (n: number, digits = 0) =>
  formatTexoValue(n, 'currency', { digits });
const day = (date: string) => formatTexoValue(date, 'date');

type Totals = {
  gallons: number;
  spend: number;
  overpaid: number;
  perGallon: number;
};
function totals(rows: Invoice[]): Totals {
  const gallons = rows.reduce((s, i) => s + i.gallons, 0);
  const spend = rows.reduce((s, i) => s + i.price_paid * i.gallons, 0);
  const overpaid = rows.reduce((s, i) => s + i.savings, 0);
  return {
    gallons,
    spend,
    overpaid,
    perGallon: gallons ? overpaid / gallons : 0,
  };
}
type SupplierRow = Totals & { id: string; name: string; fills: number };
const supplierColumns: TexoTableViewColumn<SupplierRow>[] = [
  { key: 'name', label: 'Supplier' },
  { key: 'fills', label: 'Fills', format: 'integer' },
  { key: 'gallons', label: 'Gallons', format: 'integer' },
  {
    key: 'spend',
    label: 'Spend',
    format: 'currency',
    formatOptions: { digits: 0 },
  },
  {
    key: 'perGallon',
    label: 'Over fair, per gallon',
    format: 'currency',
    formatOptions: { digits: 2 },
  },
  {
    key: 'overpaid',
    label: 'Overpaid',
    format: 'currency',
    formatOptions: { digits: 0 },
  },
];
const change = (now: number, before: number) =>
  before ? (now - before) / Math.abs(before) : null;

const SPECS: Record<
  string,
  { spec: string; at: string; samples: [number, number][] }
> = {
  'spec-b': {
    spec: 'root = Add("Overview", [perTruck])\nperTruck = Section("Overpaid per truck", [chart], "Total overpaid vs a fair price, by truck, over the last 90 days")\nchart = Chart("bar", byTruck, "truck.name", [Series("savings", "Overpaid")], "-savings")\nbyTruck = Join(totals, "trucks", "truck_id", "truck")\ntotals = Totals("invoices", "truck_id")\n',
    at: 'bottom',
    samples: [
      [0.67, 20],
      [0.98, 34],
      [0.98, 55],
      [0.98, 73],
      [0.98, 91],
      [0.98, 102],
      [0.99, 117],
      [1.05, 142],
      [1.13, 159],
      [1.16, 175],
      [1.22, 189],
      [1.27, 212],
      [1.33, 226],
      [1.38, 243],
      [1.44, 259],
      [1.49, 275],
      [1.55, 292],
      [1.65, 310],
      [1.66, 329],
      [1.72, 334],
    ],
  },
  'sonnet-b': {
    spec: 'root = Add("Overview", [perTruck])\nperTruck = Section("Overpaid per truck", [chart], "USD paid above a fair price, last 90 days, all trucks in your fleets")\nchart = Chart("bar", withTruck, "truck.name", [Series("savings", "Overpaid (USD)")], "-savings")\nwithTruck = Join(byTruck, "trucks", "truck_id", "truck")\nbyTruck = Totals("invoices", "truck_id", null, 90)\n',
    at: 'bottom',
    samples: [
      [0.53, 4],
      [0.69, 22],
      [0.69, 38],
      [0.7, 55],
      [0.7, 75],
      [0.74, 92],
      [0.77, 114],
      [0.81, 135],
      [0.84, 156],
      [0.88, 172],
      [0.91, 188],
      [1, 204],
      [1, 227],
      [1.03, 239],
      [1.06, 258],
      [1.1, 273],
      [1.13, 287],
      [1.17, 303],
      [1.2, 318],
      [1.24, 337],
      [1.28, 356],
      [1.31, 361],
    ],
  },
};
const specData = { useRows, useSum } as never;

export default function Overview() {
  const pick = SPECS[useSearchParam('spec') ?? ''];
  const at = useSearchParam('at');
  const cut =
    pick && at !== null
      ? (pick.samples.filter(([t]) => t <= Number(at)).at(-1)?.[1] ?? 0)
      : null;
  const shown = pick && (cut === null ? pick.spec : pick.spec.slice(0, cut));
  const spec = shown ? (
    <TexoSpec
      spec={shown}
      streaming={cut !== null && cut < pick.spec.length}
      data={specData}
    />
  ) : null;
  const me = useMe();
  const navigate = useNavigate();
  const colors = useTexoChartColors();
  const [state, setState] = useSetState({ days: '30' });
  const {
    data: invoices = [],
    loading: invoicesLoading,
    error,
  } = useRows('invoices', { mine: true });
  const { data: trucks = [] } = useRows('trucks', { mine: true });
  const loading = invoicesLoading && invoices.length === 0;

  // The window ends on the latest invoice in the data; the previous window is the same length right before it.
  const days = Number(state.days);
  const dates = invoices.map((i) => i.date).sort();
  const end = dates.at(-1) ?? iso(Date.now());
  const endTime = Date.parse(end + 'T00:00:00Z');
  const from = iso(endTime - (days - 1) * DAY_MS);
  const previousFrom = iso(endTime - (2 * days - 1) * DAY_MS);
  const hasPrevious = (dates[0] ?? end) <= previousFrom;
  const current = invoices.filter((i) => i.date >= from);
  const previous = invoices.filter(
    (i) => i.date >= previousFrom && i.date < from,
  );
  const now = totals(current);
  const before = totals(previous);

  const daily = Array.from({ length: days }, (_, k) => {
    const date = iso(endTime - (days - 1 - k) * DAY_MS);
    return { date, ...totals(current.filter((i) => i.date === date)) };
  });
  const delta = (pick: (t: Totals) => number) =>
    hasPrevious ? change(pick(now), pick(before)) : null;
  const deltaLabel = hasPrevious
    ? `vs previous ${days} days`
    : 'no earlier data';

  const truckName = new Map(trucks.map((t) => [t.id, t.name]));
  const attention = current
    .filter((i) => i.savings > 0)
    .sort((a, b) => b.savings / b.gallons - a.savings / a.gallons)
    .slice(0, 5);

  const suppliers: SupplierRow[] = [...new Set(current.map((i) => i.supplier))]
    .map((name) => {
      const rows = current.filter((i) => i.supplier === name);
      return { id: name, name, fills: rows.length, ...totals(rows) };
    })
    .sort((a, b) => b.overpaid - a.overpaid);

  return (
    <TexoPageShell
      title="Overview"
      description={`${day(from)} to ${day(end)} · ${trucks.length} trucks: ${me.scopeLabel}`}
      actions={
        <BaseSegmentedControl
          size="xs"
          data={ranges}
          value={state.days}
          onChange={(value) => setState({ days: value })}
          aria-label="Date range"
        />
      }
    >
      {pick?.at === 'top' && spec}
      {error ? (
        <TexoErrorState title="Could not load invoices" error={error} />
      ) : (
        <>
          <TexoKpiRow
            loading={loading}
            items={[
              {
                label: 'Fuel spend',
                value: now.spend,
                format: 'currency',
                formatOptions: { digits: 0 },
                delta: delta((t) => t.spend),
                goodDirection: 'down',
                deltaLabel,
                trend: daily.map((d) => d.spend),
              },
              {
                label: 'Overpaid vs fair price',
                value: now.overpaid,
                format: 'currency',
                formatOptions: { digits: 0 },
                delta: delta((t) => t.overpaid),
                goodDirection: 'down',
                deltaLabel,
                trend: daily.map((d) => d.overpaid),
              },
              {
                label: 'Overpaid per gallon',
                value: now.perGallon,
                format: 'currency',
                formatOptions: { digits: 2 },
                delta: delta((t) => t.perGallon),
                goodDirection: 'down',
                deltaLabel,
                trend: daily.map((d) => d.perGallon),
              },
              {
                label: 'Gallons',
                value: now.gallons,
                format: 'integer',
                delta: delta((t) => t.gallons),
                deltaLabel,
                trend: daily.map((d) => d.gallons),
              },
            ]}
          />

          <BaseGrid gap="lg" type="container">
            <BaseGrid.Col span={{ base: 12, md: 7 }}>
              <TexoSection
                title="Overpaid per day"
                description={`What paying wholesale plus ${usd(fairMargin, 2)} a gallon would have saved`}
              >
                {loading ? (
                  <BaseSkeleton h={280} />
                ) : (
                  <BaseAreaChart
                    h={280}
                    data={daily.map((d) => ({
                      date: day(d.date).replace(/, \d{4}$/, ''),
                      overpaid: Math.round(d.overpaid),
                    }))}
                    dataKey="date"
                    series={[
                      {
                        name: 'overpaid',
                        label: 'Overpaid',
                        color: colors[0]!,
                      },
                    ]}
                    curveType="monotone"
                    withGradient={false}
                    fillOpacity={0.12}
                    strokeWidth={1.5}
                    withDots={false}
                    gridAxis="x"
                    tickLine="none"
                    xAxisProps={{ minTickGap: 32 }}
                    valueFormatter={(n) => usd(n)}
                  />
                )}
              </TexoSection>
            </BaseGrid.Col>
            <BaseGrid.Col span={{ base: 12, md: 5 }}>
              <TexoSection
                title="Needs attention"
                description="Fills furthest over the fair price"
                flush
              >
                <TexoItemList
                  withBorder={false}
                  loading={loading}
                  emptyText="No fill was over the fair price in this range."
                  items={attention.map((i) => ({
                    id: i.id,
                    title: `${i.supplier} · ${truckName.get(i.truck_id) ?? 'Truck ' + i.truck_id}`,
                    description: `${day(i.date)} · ${i.gallons.toLocaleString('en-US')} gal at ${usd(i.price_paid, 3)}`,
                    meta: usd(i.savings, 2),
                    status: {
                      label: `${usd(i.savings / i.gallons, 2)}/gal over`,
                      color: 'red',
                    },
                    onClick: () =>
                      navigate(href('/invoices/:id', { id: i.id })),
                  }))}
                />
              </TexoSection>
            </BaseGrid.Col>
          </BaseGrid>

          <TexoSection
            title="Suppliers"
            description="Who charges the most over wholesale in this range"
            variant="plain"
          >
            <TexoTableView
              rows={suppliers}
              columns={supplierColumns}
              noun="supplier"
              caption="Suppliers"
              defaultSort={{ key: 'overpaid', direction: 'desc' }}
              hideableColumns={false}
              loading={loading}
            />
          </TexoSection>
        </>
      )}
      {pick?.at === 'bottom' && spec}
    </TexoPageShell>
  );
}
