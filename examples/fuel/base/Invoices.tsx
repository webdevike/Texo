import {
  BaseAlert,
  BaseBadge,
  BaseCard,
  BaseGroup,
  BaseStack,
  BaseText,
  BaseTitle,
  TexoDataTable,
} from '@texo/ui';
import { useMe, useRows, useSum } from '@fuel/api';

const WINDOW_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

const columns = [
  { key: 'date', label: 'Date', width: 110 },
  { key: 'truck', label: 'Truck', width: 80 },
  { key: 'supplier', label: 'Supplier' },
  { key: 'gallons', label: 'Gallons', align: 'right' as const, width: 90 },
  { key: 'price_paid', label: 'Paid/gal', align: 'right' as const, width: 90 },
  { key: 'wholesale', label: 'Wholesale', align: 'right' as const, width: 100 },
  { key: 'savings', label: 'Overpaid', align: 'right' as const, width: 100 },
];

const iso = (d: Date) => d.toISOString().slice(0, 10);

export default function Invoices() {
  const me = useMe();
  // `mine`: each viewer's own trucks (a dispatcher's, or every truck for the owner) and their invoices.
  const {
    data: trucks = [],
    loading: trucksLoading,
    error: trucksError,
  } = useRows('trucks', { mine: true });
  // The window ends on the most recent invoice date in the data, so it stays "the last 2 weeks" of what exists.
  const { data: byDate = [], loading: datesLoading } = useSum(
    'invoices',
    'date',
  );
  const latest = byDate
    .map((r) => String(r.key))
    .sort()
    .pop();
  const to = latest ?? iso(new Date());
  const from = iso(
    new Date(
      new Date(to + 'T00:00:00Z').getTime() - (WINDOW_DAYS - 1) * DAY_MS,
    ),
  );
  const {
    data: invoices = [],
    loading: invoicesLoading,
    error: invoicesError,
  } = useRows('invoices', { mine: true, from, to });

  const loading = trucksLoading || datesLoading || invoicesLoading;
  const error = trucksError || invoicesError;
  const rows = invoices.map((i) => ({
    ...i,
    id: String(i.id),
    truck: trucks.find((t) => t.id === i.truck_id)?.name ?? i.truck_id,
  }));
  const total = invoices.reduce((s, i) => s + i.savings, 0);

  return (
    <BaseStack gap="md">
      <BaseGroup justify="space-between">
        <BaseStack gap="2xs">
          <BaseTitle order={2}>My trucks' invoices</BaseTitle>
          <BaseText size="sm" c="dimmed">
            Last 2 weeks ({from} to {to}) · {trucks.length}{' '}
            {trucks.length === 1 ? 'truck' : 'trucks'}: {me.scopeLabel}
          </BaseText>
        </BaseStack>
        <BaseGroup gap="xs">
          <BaseBadge variant="light">{invoices.length} invoices</BaseBadge>
          <BaseBadge color="red" variant="light">
            ${Math.round(total).toLocaleString()} overpaid
          </BaseBadge>
        </BaseGroup>
      </BaseGroup>
      {error && (
        <BaseAlert color="red" title="Could not load invoices">
          {String(error)}
        </BaseAlert>
      )}
      {!loading && !error && rows.length === 0 ? (
        <BaseCard withBorder>
          <BaseText c="dimmed">
            No invoices for your trucks between {from} and {to}.
          </BaseText>
        </BaseCard>
      ) : (
        <BaseCard withBorder p={0} h={560}>
          <TexoDataTable
            columns={columns}
            rows={rows}
            loading={loading}
            renderCell={(c, v) =>
              typeof v === 'number' ? (
                <BaseText
                  size="sm"
                  ta="right"
                  c={c.key === 'savings' && v > 0 ? 'red' : undefined}
                >
                  {['price_paid', 'wholesale'].includes(c.key)
                    ? '$' + v.toFixed(3)
                    : c.key === 'savings'
                      ? '$' + v.toFixed(2)
                      : v.toLocaleString()}
                </BaseText>
              ) : (
                <BaseText size="sm">{String(v)}</BaseText>
              )
            }
          />
        </BaseCard>
      )}
    </BaseStack>
  );
}
