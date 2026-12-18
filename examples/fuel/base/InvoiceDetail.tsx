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
  formatTexoValue,
  useTexoChartColors,
} from '@texo/ui';
import type { TexoTableViewColumn } from '@texo/ui';
import {
  Link,
  fairMargin,
  href,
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

export default function InvoiceDetail() {
  const { id } = useParams<'/invoices/:id'>();
  const me = useMe();
  const navigate = useNavigate();
  const colors = useTexoChartColors();
  const { data: invoice, loading, error } = useRow('invoices', id);
  const { data: invoices = [] } = useRows('invoices', { mine: true });
  const { data: trucks = [] } = useRows('trucks', { mine: true });
  usePageTitle(invoice ? `Invoice #${invoice.id}` : null);

  if (loading && !invoice)
    return <TexoLoadingState rows={8} label="Loading invoice" />;
  if (!invoice)
    return (
      <TexoEmptyState
        title="Invoice not found"
        description={
          error
            ? String(error)
            : `There is no invoice ${id} for ${me.scopeLabel}.`
        }
        action={
          <BaseButton variant="default" onClick={() => navigate('/invoices')}>
            All invoices
          </BaseButton>
        }
      />
    );

  const truck = trucks.find((t) => t.id === invoice.truck_id);
  const truckName = truck?.name ?? `Truck ${invoice.truck_id}`;
  const fair = invoice.wholesale + fairMargin;
  const over = invoice.savings > 0;
  const sameTruck = invoices
    .filter((i) => i.truck_id === invoice.truck_id)
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  const sameSupplier = invoices
    .filter((i) => i.supplier === invoice.supplier && i.id !== invoice.id)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 8);

  return (
    <TexoRecordDetail
      variant="page"
      title={`Invoice #${invoice.id}`}
      status={
        over
          ? { label: `${usd(invoice.savings)} over fair price`, color: 'red' }
          : { label: 'At or under fair price', color: 'teal' }
      }
      subtitle={`${invoice.supplier} · ${day(invoice.date)} · ${invoice.region}`}
      facts={[
        {
          label: 'Total',
          value: invoice.price_paid * invoice.gallons,
          format: 'currency',
        },
        {
          label: 'Gallons',
          value: invoice.gallons,
          format: 'number',
          formatOptions: { digits: 1 },
        },
        {
          label: 'Paid per gallon',
          value: invoice.price_paid,
          format: 'currency',
          formatOptions: { digits: 3 },
        },
        {
          label: 'Fair per gallon',
          value: fair,
          format: 'currency',
          formatOptions: { digits: 3 },
        },
        {
          label: 'Over fair price',
          value: invoice.savings,
          format: 'currency',
        },
      ]}
      columns={3}
      sections={[
        {
          title: 'Details',
          fields: [
            { label: 'Date', value: invoice.date, format: 'date' },
            {
              label: 'Truck',
              value: truckName,
              render: truck ? (
                <Link
                  to="/trucks/:id"
                  params={{ id: truck.id }}
                  size="sm"
                  fw={500}
                  display="inline-block"
                  lh={1.9}
                >
                  {truckName}
                </Link>
              ) : undefined,
            },
            { label: 'Supplier', value: invoice.supplier },
            { label: 'Region', value: invoice.region },
            {
              label: 'Wholesale that day',
              value: invoice.wholesale,
              format: 'currency',
              formatOptions: { digits: 3 },
            },
            {
              label: 'Fair margin',
              value: fairMargin,
              format: 'currency',
              formatOptions: { digits: 2 },
            },
          ],
        },
      ]}
    >
      <BaseGrid gap="lg" type="container">
        <BaseGrid.Col span={{ base: 12, md: 8 }}>
          <BaseStack gap="lg">
            <TexoSection
              title={`${truckName}: price paid vs fair price`}
              description="USD per gallon. Solid: paid. Dashed: fair price. The red line marks this invoice"
            >
              <BaseLineChart
                h={220}
                data={sameTruck.map((i) => ({
                  date: i.date,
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
                referenceLines={[{ x: invoice.date, color: 'red.6' }]}
                curveType="linear"
                withDots={false}
                strokeWidth={1.5}
                gridAxis="x"
                tickLine="none"
                xAxisProps={{
                  tickFormatter: (d: string) => day(d).replace(/, \d{4}$/, ''),
                  minTickGap: 32,
                }}
                yAxisProps={{ domain: ['auto', 'auto'] }}
                valueFormatter={(n) => usd(n, 3)}
              />
            </TexoSection>
            <TexoSection title={`Other fills for ${truckName}`} variant="plain">
              <TexoTableView
                rows={sameTruck.filter((i) => i.id !== invoice.id)}
                columns={fillColumns}
                noun="fill"
                caption={`Other fills for ${truckName}`}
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
          <TexoSection
            title={`Recent at ${invoice.supplier}`}
            description={`Latest invoices for ${me.scopeLabel}`}
          >
            <TexoActivity
              emptyText="No other invoices from this supplier."
              items={sameSupplier.map((i) => ({
                id: i.id,
                title:
                  trucks.find((t) => t.id === i.truck_id)?.name ??
                  `Truck ${i.truck_id}`,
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
