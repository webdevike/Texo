import {
  BaseButton,
  BaseGrid,
  BaseLineChart,
  BaseStack,
  TexoActivity,
  TexoEmptyState,
  TexoLoadingState,
  TexoRecordDetail,
  TexoSection,
  TexoTableView,
  baseNotifications,
  formatTexoValue,
  useTexoChartColors,
} from '@texo/ui';
import type { TexoTableViewColumn } from '@texo/ui';
import {
  fairMargin,
  href,
  updateRow,
  useMe,
  useNavigate,
  useParams,
  usePageTitle,
  useRow,
  useRows,
} from '@fuel/api';
import type { Invoice } from '@fuel/api';

const usd = (n: number, digits = 2) =>
  formatTexoValue(n, 'currency', { digits });
const day = (date: string) => formatTexoValue(date, 'date');

const fillColumns: TexoTableViewColumn<Invoice>[] = [
  { key: 'date', label: 'Date', format: 'date' },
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
  { key: 'savings', label: 'Over fair price', format: 'currency' },
];

export default function TruckDetail() {
  const { id } = useParams<'/trucks/:id'>();
  const me = useMe();
  const navigate = useNavigate();
  const colors = useTexoChartColors();
  const { data: truck, loading, error } = useRow('trucks', id);
  const { data: invoices = [] } = useRows('invoices', {
    mine: true,
    truck_id: Number(id),
  });
  const { data: trucks = [] } = useRows('trucks', { mine: true });
  usePageTitle(truck?.name);

  if (loading && !truck)
    return <TexoLoadingState rows={8} label="Loading truck" />;
  if (!truck)
    return (
      <TexoEmptyState
        title="Truck not found"
        description={
          error
            ? String(error)
            : `There is no truck ${id} among ${me.scopeLabel}.`
        }
        action={
          <BaseButton variant="default" onClick={() => navigate('/trucks')}>
            All trucks
          </BaseButton>
        }
      />
    );

  const fills = [...invoices].sort((a, b) => (a.date < b.date ? 1 : -1));
  const gallons = fills.reduce((s, i) => s + i.gallons, 0);
  const spend = fills.reduce((s, i) => s + i.price_paid * i.gallons, 0);
  const overpaid = fills.reduce((s, i) => s + i.savings, 0);
  const perGallon = gallons ? overpaid / gallons : 0;
  const overpaying = perGallon > 0.1;
  const canEdit = me.role === 'admin' || me.role === 'editor';
  const dispatchers = [
    ...new Set(trucks.map((t) => t.dispatcher).filter((d): d is string => !!d)),
  ].sort();

  const save = (patch: Record<string, string | number>, what: string) =>
    updateRow('trucks', truck.id, patch).then(
      () => baseNotifications.show({ message: `${what} saved`, color: 'teal' }),
      (e: Error) => {
        baseNotifications.show({
          title: `Could not save the ${what.toLowerCase()}`,
          message: e.message,
          color: 'red',
        });
        throw e;
      },
    );

  return (
    <TexoRecordDetail
      variant="page"
      title={truck.name}
      status={
        overpaying
          ? { label: 'Overpaying', color: 'red' }
          : { label: 'Fair prices', color: 'teal' }
      }
      subtitle={`${truck.fleet} · ${truck.fuel_type} · dispatched by ${truck.dispatcher ?? 'nobody'}`}
      facts={[
        { label: 'Fills', value: fills.length, format: 'integer' },
        { label: 'Gallons', value: gallons, format: 'integer' },
        {
          label: 'Fuel spend',
          value: spend,
          format: 'currency',
          formatOptions: { digits: 0 },
        },
        {
          label: 'Overpaid',
          value: overpaid,
          format: 'currency',
          formatOptions: { digits: 0 },
        },
        {
          label: 'Over fair, per gallon',
          value: perGallon,
          format: 'currency',
          formatOptions: { digits: 2 },
        },
      ]}
      columns={3}
      sections={[
        {
          title: 'Details',
          fields: [
            {
              label: 'Name',
              value: truck.name,
              edit: canEdit
                ? {
                    type: 'text',
                    label: 'Truck name',
                    onSave: (name) => save({ name }, 'Name'),
                  }
                : undefined,
            },
            { label: 'Fleet', value: truck.fleet },
            { label: 'Fuel', value: truck.fuel_type },
            {
              label: 'Tank capacity (gal)',
              value: truck.tank_gal,
              format: 'integer',
              edit: canEdit
                ? {
                    type: 'number',
                    label: 'Tank capacity',
                    onSave: (v) =>
                      save({ tank_gal: Number(v) }, 'Tank capacity'),
                  }
                : undefined,
            },
            {
              label: 'Dispatcher',
              value: truck.dispatcher,
              edit:
                me.role === 'admin'
                  ? {
                      type: 'select',
                      options: dispatchers,
                      label: 'Dispatcher',
                      onSave: (v) => save({ dispatcher: v }, 'Dispatcher'),
                    }
                  : undefined,
            },
            { label: 'Last fill', value: fills[0]?.date, format: 'date' },
          ],
        },
      ]}
    >
      <BaseGrid gap="lg" type="container">
        <BaseGrid.Col span={{ base: 12, md: 8 }}>
          <BaseStack gap="lg">
            <TexoSection
              title="Price paid vs fair price"
              description={`USD per gallon. Solid: paid. Dashed: fair price (that day's wholesale plus ${usd(fairMargin)})`}
            >
              <BaseLineChart
                h={220}
                data={[...fills].reverse().map((i) => ({
                  date: day(i.date).replace(/, \d{4}$/, ''),
                  paid: i.price_paid,
                  fair: +(i.wholesale + fairMargin).toFixed(3),
                }))}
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
            <TexoSection
              title="Fills"
              description="Every invoice for this truck"
              variant="plain"
            >
              <TexoTableView
                rows={fills}
                columns={fillColumns}
                noun="fill"
                caption={`Fills for ${truck.name}`}
                defaultSort={{ key: 'date', direction: 'desc' }}
                pageSize={10}
                hideableColumns={false}
                onRowClick={(r) =>
                  navigate(href('/invoices/:id', { id: r.id }))
                }
              />
            </TexoSection>
          </BaseStack>
        </BaseGrid.Col>
        <BaseGrid.Col span={{ base: 12, md: 4 }}>
          <TexoSection title="Activity">
            <TexoActivity
              emptyText="No fills yet."
              items={fills.slice(0, 8).map((i) => ({
                id: i.id,
                title: i.supplier,
                description: `${i.gallons.toLocaleString('en-US')} gal at ${usd(i.price_paid, 3)}, ${
                  i.savings > 0
                    ? usd(i.savings / i.gallons) + ' over fair'
                    : 'at or under fair'
                }`,
                time: i.date,
                color: i.savings > 0 ? 'red' : 'teal',
              }))}
            />
          </TexoSection>
        </BaseGrid.Col>
      </BaseGrid>
    </TexoRecordDetail>
  );
}
