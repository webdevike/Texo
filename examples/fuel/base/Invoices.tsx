import {
  BaseText,
  TexoPageShell,
  TexoSpecSlot,
  TexoTableView,
  formatTexoValue,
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

const columns: TexoTableViewColumn<Row>[] = [
  { key: 'id', label: 'Invoice', render: (r) => `#${r.id}`, width: '6rem' },
  { key: 'date', label: 'Date', format: 'date', width: '8rem' },
  { key: 'truck', label: 'Truck', width: '6rem' },
  { key: 'supplier', label: 'Supplier' },
  { key: 'region', label: 'Region' },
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
  { key: 'total', label: 'Total', format: 'currency' },
  {
    key: 'savings',
    label: 'Over fair price',
    format: 'currency',
    render: (r) => (
      <BaseText size="sm" span c={r.savings > 0 ? 'red' : 'dimmed'}>
        {formatTexoValue(r.savings, 'currency')}
      </BaseText>
    ),
  },
];

export default function Invoices() {
  const me = useMe();
  const navigate = useNavigate();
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
  const options = (pick: (r: Row) => string) =>
    [...new Set(rows.map(pick))].sort();

  return (
    <TexoPageShell
      title="Invoices"
      description={`${q ? `Fill-ups matching '${q}'` : 'Every fill-up'} for ${me.scopeLabel}, checked against that day's wholesale price.`}
    >
      <TexoSpecSlot name="top" />
      <TexoTableView
        key={latest}
        rows={rows}
        columns={columns}
        noun="invoice"
        caption="Invoices"
        search={['id', 'supplier', 'truck', 'region']}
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
          {
            name: 'region',
            kind: 'enum',
            label: 'Region',
            options: options((r) => r.region),
          },
        ]}
        dateKey="date"
        today={today}
        defaultDateRange={
          today
            ? [
                new Date(today.getTime() - 29 * DAY_MS)
                  .toISOString()
                  .slice(0, 10),
                latest,
              ]
            : [null, null]
        }
        defaultSort={{ key: 'date', direction: 'desc' }}
        defaultHiddenColumns={['region', 'fair']}
        pageSize={25}
        loading={loading && invoices.length === 0}
        error={error}
        emptyTitle="No invoices match"
        onRowClick={(r) => navigate(href('/invoices/:id', { id: r.id }))}
      />
      <TexoSpecSlot name="bottom" />
    </TexoPageShell>
  );
}
