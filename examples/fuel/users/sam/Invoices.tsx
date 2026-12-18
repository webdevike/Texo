import {
  BaseAlert,
  BaseBadge,
  BaseCard,
  BaseGroup,
  BaseModal,
  BaseSimpleGrid,
  BaseStack,
  BaseText,
  BaseTitle,
  TexoDataTable,
} from '@texo/ui';
import { Anchor, Box } from '@mantine/core';
import { LineChart } from '@mantine/charts';
import { DatePickerInput } from '@mantine/dates';
import { useSetState } from '@mantine/hooks';
import { IconCalendar } from '@tabler/icons-react';
import { fairMargin, useMe, useRows, useSum } from '@fuel/api';
import type { Invoice } from '@fuel/api';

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

type Range = [string | null, string | null];
type State = {
  picked: Range | null;
  applied: [string, string] | null;
  selected: Invoice | null;
  opened: boolean;
};

const iso = (d: Date) => d.toISOString().slice(0, 10);
const perGal = (n: number) => '$' + n.toFixed(3);
const money = (n: number) => '$' + n.toFixed(2);

export default function Invoices() {
  const me = useMe();
  const dispatcher = me?.name ?? 'Sam';
  const [state, setState] = useSetState<State>({
    picked: null,
    applied: null,
    selected: null,
    opened: false,
  });
  const {
    data: trucks = [],
    loading: trucksLoading,
    error: trucksError,
  } = useRows('trucks', { dispatcher });
  // The default window ends on the most recent invoice date in the data, so it stays "the last 2 weeks" of what exists.
  const { data: byDate = [], loading: datesLoading } = useSum(
    'invoices',
    'date',
  );
  const dates = byDate.map((r) => String(r.key)).sort();
  const earliest = dates[0];
  const latest = dates[dates.length - 1];
  const defaultTo = latest ?? iso(new Date());
  const defaultFrom = iso(
    new Date(
      new Date(defaultTo + 'T00:00:00Z').getTime() - (WINDOW_DAYS - 1) * DAY_MS,
    ),
  );
  // A picked range replaces the default window; clearing the picker returns to the last 2 weeks.
  const from = state.applied ? state.applied[0] : defaultFrom;
  const to = state.applied ? state.applied[1] : defaultTo;
  const {
    data: invoices = [],
    loading: invoicesLoading,
    error: invoicesError,
  } = useRows('invoices', { from, to });
  // Every fill of the clicked invoice's truck, for the chart in the modal (hooks cannot be conditional,
  // so before any click this reads the first of my trucks).
  const historyTruckId = state.selected?.truck_id ?? trucks[0]?.id ?? 0;
  const {
    data: history = [],
    loading: historyLoading,
    error: historyError,
  } = useRows('invoices', { truck_id: historyTruckId });

  const loading = trucksLoading || datesLoading || invoicesLoading;
  const error = trucksError || invoicesError;
  const mine = invoices
    .filter((i) => trucks.some((t) => t.id === i.truck_id))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const rows = mine.map((i) => ({
    ...i,
    id: String(i.id),
    truck: trucks.find((t) => t.id === i.truck_id)?.name ?? i.truck_id,
  }));
  const total = mine.reduce((s, i) => s + i.savings, 0);

  const onRange = (v: Range) => {
    if (v[0] && v[1]) setState({ picked: v, applied: [v[0], v[1]] });
    else if (!v[0] && !v[1]) setState({ picked: null, applied: null });
    else setState({ picked: v });
  };
  const openInvoice = (id: string) => {
    const inv = mine.find((i) => String(i.id) === id);
    if (inv) setState({ selected: inv, opened: true });
  };

  const sel = state.selected;
  const selTruck = sel ? trucks.find((t) => t.id === sel.truck_id) : undefined;
  const selName = selTruck?.name ?? (sel ? String(sel.truck_id) : '');
  const truckFills = sel
    ? history
        .filter((i) => i.truck_id === sel.truck_id)
        .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    : [];
  const chart = truckFills.map((i) => ({
    date: i.date,
    price_paid: i.price_paid,
    wholesale: i.wholesale,
  }));
  const details = sel
    ? [
        { label: 'Date', value: sel.date },
        {
          label: 'Truck',
          value: selTruck ? selName + ' · ' + selTruck.fuel_type : selName,
        },
        { label: 'Supplier', value: sel.supplier },
        { label: 'Region', value: sel.region },
        { label: 'Gallons', value: sel.gallons.toLocaleString() },
        { label: 'Paid per gallon', value: perGal(sel.price_paid) },
        { label: 'Wholesale that day', value: perGal(sel.wholesale) },
        {
          label: 'Fair price (wholesale + ' + perGal(fairMargin) + ')',
          value: perGal(sel.wholesale + fairMargin),
        },
        { label: 'Invoice total', value: money(sel.price_paid * sel.gallons) },
      ]
    : [];

  return (
    <BaseStack gap="md">
      <BaseGroup justify="space-between" align="flex-end">
        <BaseStack gap="2xs">
          <BaseTitle order={2}>My trucks' invoices</BaseTitle>
          <BaseText size="sm" c="dimmed">
            {state.applied ? 'Custom range' : 'Last 2 weeks'} ({from} to {to}) ·{' '}
            {trucks.length} trucks dispatched by {dispatcher}
          </BaseText>
        </BaseStack>
        <BaseGroup gap="xs" align="flex-end">
          <DatePickerInput
            type="range"
            label="Date range"
            placeholder="Last 2 weeks"
            clearable={!!state.picked}
            w={280}
            leftSection={<IconCalendar size={16} />}
            valueFormat="YYYY-MM-DD"
            value={state.picked ?? [from, to]}
            onChange={onRange}
            minDate={earliest}
            maxDate={latest}
          />
          <BaseBadge variant="light">{mine.length} invoices</BaseBadge>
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
            renderCell={(c, v, row) => (
              <Box
                w="100%"
                style={{ cursor: 'pointer' }}
                onClick={() => openInvoice(String(row.id))}
              >
                {c.key === 'date' ? (
                  <Anchor
                    component="button"
                    type="button"
                    size="sm"
                    aria-label={'Open invoice details for ' + String(v)}
                  >
                    {String(v)}
                  </Anchor>
                ) : typeof v === 'number' ? (
                  <BaseText
                    size="sm"
                    ta="right"
                    c={c.key === 'savings' && v > 0 ? 'red' : undefined}
                  >
                    {['price_paid', 'wholesale'].includes(c.key)
                      ? perGal(v)
                      : c.key === 'savings'
                        ? money(v)
                        : v.toLocaleString()}
                  </BaseText>
                ) : (
                  <BaseText size="sm">{String(v)}</BaseText>
                )}
              </Box>
            )}
          />
        </BaseCard>
      )}
      {!loading && rows.length > 0 && (
        <BaseText size="xs" c="dimmed">
          Click an invoice to see its details and the truck's price history.
        </BaseText>
      )}

      <BaseModal
        opened={state.opened}
        onClose={() => setState({ opened: false })}
        size="xl"
        title={
          sel
            ? 'Invoice #' + sel.id + ' · ' + selName + ' · ' + sel.date
            : 'Invoice'
        }
      >
        {sel && (
          <BaseStack gap="md">
            <BaseGroup justify="space-between">
              <BaseText fw={600}>{sel.supplier}</BaseText>
              <BaseBadge
                color={sel.savings > 0 ? 'red' : 'teal'}
                variant="light"
                size="lg"
              >
                {sel.savings > 0
                  ? money(sel.savings) + ' overpaid'
                  : money(-sel.savings) + ' under fair price'}
              </BaseBadge>
            </BaseGroup>
            <BaseSimpleGrid cols={{ base: 2, sm: 3 }}>
              {details.map((d) => (
                <BaseStack key={d.label} gap={0}>
                  <BaseText size="xs" c="dimmed">
                    {d.label}
                  </BaseText>
                  <BaseText size="sm" fw={600}>
                    {d.value}
                  </BaseText>
                </BaseStack>
              ))}
            </BaseSimpleGrid>
            <BaseCard withBorder>
              <BaseText fw={600}>{selName}: price paid vs wholesale</BaseText>
              <BaseText size="xs" c="dimmed" mb="sm">
                {chart.length > 0
                  ? chart.length +
                    ' fills, ' +
                    chart[0].date +
                    ' to ' +
                    chart[chart.length - 1].date +
                    ' (USD per gallon)'
                  : 'USD per gallon'}
              </BaseText>
              {historyError ? (
                <BaseAlert
                  color="red"
                  title="Could not load this truck's fills"
                >
                  {String(historyError)}
                </BaseAlert>
              ) : historyLoading ? (
                <BaseText c="dimmed">Loading…</BaseText>
              ) : chart.length === 0 ? (
                <BaseText c="dimmed">No fills found for this truck.</BaseText>
              ) : (
                <LineChart
                  h={260}
                  data={chart}
                  dataKey="date"
                  curveType="linear"
                  withLegend
                  series={[
                    {
                      name: 'price_paid',
                      label: 'Price paid',
                      color: 'cyan.5',
                    },
                    {
                      name: 'wholesale',
                      label: 'Wholesale',
                      color: 'orange.5',
                    },
                  ]}
                  valueFormatter={perGal}
                  yAxisProps={{ domain: ['auto', 'auto'] }}
                  referenceLines={[
                    { x: sel.date, label: 'This invoice', color: 'red.6' },
                  ]}
                />
              )}
            </BaseCard>
          </BaseStack>
        )}
      </BaseModal>
    </BaseStack>
  );
}
