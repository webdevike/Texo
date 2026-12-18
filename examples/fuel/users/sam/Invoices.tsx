import {
  BaseLineChart,
  BaseText,
  TexoPageShell,
  TexoSection,
  TexoTableView,
  formatTexoValue,
  useTexoChartColors,
} from '@texo/ui';
import type { TexoTableViewColumn } from '@texo/ui';
import {
  fairMargin,
  href,
  useMe,
  useNavigate,
  useRows,
  useSearchParam,
} from '@fuel/api';
import type { Invoice } from '@fuel/api';

const DAY_MS = 24 * 60 * 60 * 1000;
type Row = Invoice & { truck: string; total: number; fair: number };

const usd = (n: number, digits = 2) =>
  formatTexoValue(n, 'currency', { digits });

const columns: TexoTableViewColumn<Row>[] = [
  { key: 'id', label: 'Invoice', render: (r) => `#${r.id}`, width: '6rem' },
  { key: 'date', label: 'Date', format: 'date', width: '8rem' },
  { key: 'truck', label: 'Truck', width: '6rem' },
  { key: 'supplier', label: 'Supplier' },
  {
    key: 'gallons',
    label: 'Gallons',
    format: 'number',
    formatOptions: { digits: 1 },
  },
  {
    key: 'price_paid',
    label: 'Paid/gal',
    format: 'currency',
    formatOptions: { digits: 3 },
  },
  {
    key: 'fair',
    label: 'Fair/gal',
    format: 'currency',
    formatOptions: { digits: 3 },
  },
  {
    key: 'savings',
    label: 'Over fair price',
    format: 'currency',
    render: (r) => (
      <BaseText size="sm" span c={r.savings > 0 ? 'red' : 'dimmed'}>
        {usd(r.savings)}
      </BaseText>
    ),
  },
];

/** My own Invoices: the team's table plus what I paid against the fair price, day by day. */
export default function Invoices() {
  const me = useMe();
  const navigate = useNavigate();
  const colors = useTexoChartColors();
  // `?q=` from the ⌘K palette's "See all": only the invoices its search matches.
  const q = useSearchParam('q') ?? undefined;
  const {
    data: invoices = [],
    loading,
    error,
  } = useRows('invoices', { mine: true, q });
  const { data: trucks = [] } = useRows('trucks', { mine: true });

  const names = new Map(trucks.map((t) => [t.id, t.name]));
  const rows: Row[] = invoices.map((i) => ({
    ...i,
    truck: names.get(i.truck_id) ?? `#${i.truck_id}`,
    total: i.price_paid * i.gallons,
    fair: i.wholesale + fairMargin,
  }));
  const latest = invoices.reduce((max, i) => (i.date > max ? i.date : max), '');
  const today = latest ? new Date(latest + 'T00:00:00Z') : undefined;
  const from = today
    ? new Date(today.getTime() - 29 * DAY_MS).toISOString().slice(0, 10)
    : '';
  const days = [...new Set(rows.map((r) => r.date))]
    .filter((d) => d >= from)
    .sort();
  const daily = days.map((date) => {
    const fills = rows.filter((r) => r.date === date);
    const gallons = fills.reduce((s, r) => s + r.gallons, 0);
    return {
      date: formatTexoValue(date, 'date').replace(/, \d{4}$/, ''),
      paid: +(fills.reduce((s, r) => s + r.total, 0) / gallons).toFixed(3),
      fair: +(
        fills.reduce((s, r) => s + r.fair * r.gallons, 0) / gallons
      ).toFixed(3),
    };
  });
  const options = (pick: (r: Row) => string) =>
    [...new Set(rows.map(pick))].sort();

  return (
    <TexoPageShell
      title="My trucks' invoices"
      description={`${q ? `Fill-ups matching '${q}'` : 'Every fill-up'} for ${me.scopeLabel}, checked against that day's wholesale price.`}
    >
      <TexoSection
        title="Paid vs fair price, last 30 days"
        description="Average USD per gallon each day. Solid: paid. Dashed: fair price."
      >
        <BaseLineChart
          h={180}
          data={daily}
          dataKey="date"
          series={[
            { name: 'paid', label: 'Paid', color: colors[0]! },
            {
              name: 'fair',
              label: 'Fair price',
              color: 'gray.5',
              strokeDasharray: '4 4',
            },
          ]}
          curveType="linear"
          withDots={false}
          strokeWidth={1.5}
          gridAxis="x"
          tickLine="none"
          xAxisProps={{ minTickGap: 32 }}
          yAxisProps={{ domain: ['auto', 'auto'] }}
          valueFormatter={(n) => usd(n, 3)}
        />
      </TexoSection>
      <TexoTableView
        key={latest}
        rows={rows}
        columns={columns}
        noun="invoice"
        caption="My trucks' invoices"
        search={['id', 'supplier', 'truck']}
        filters={[
          {
            name: 'supplier',
            kind: 'enum',
            label: 'Supplier',
            options: options((r) => r.supplier),
          },
          {
            name: 'truck',
            kind: 'enum',
            label: 'Truck',
            options: options((r) => r.truck),
          },
        ]}
        dateKey="date"
        today={today}
        defaultDateRange={today ? [from, latest] : [null, null]}
        defaultSort={{ key: 'date', direction: 'desc' }}
        pageSize={25}
        loading={loading && invoices.length === 0}
        error={error}
        emptyTitle="No invoices match"
        onRowClick={(r) => navigate(href('/invoices/:id', { id: r.id }))}
      />
    </TexoPageShell>
  );
}
