import {
  BaseAreaChart,
  BaseBadge,
  BaseBarsList,
  TexoKpiRow,
  TexoPageShell,
  TexoSection,
  TexoTableView,
  formatTexoValue,
  useTexoChartColors,
} from '@texo/ui';
import { IconGasStation, IconPigMoney } from '@tabler/icons-react';

const monthly = [
  { month: 'Jul', paid: 15820, fair: 14110 },
  { month: 'Aug', paid: 16430, fair: 14620 },
  { month: 'Sep', paid: 15210, fair: 14050 },
  { month: 'Oct', paid: 17040, fair: 15380 },
  { month: 'Nov', paid: 16180, fair: 15020 },
  { month: 'Dec 1-17', paid: 8420, fair: 7870 },
];

const overpaidBySupplier = [
  { name: 'QuickFill', value: 3720 },
  { name: 'RoadStar Fuel', value: 2430 },
  { name: 'Harbor Energy', value: 1310 },
  { name: 'PetroPoint', value: 590 },
];

const fillUps = [
  { id: 1, date: '2026-12-17', truck: 'T-03', supplier: 'QuickFill', gallons: 212.4, paid: 903, fair: 785 },
  { id: 2, date: '2026-12-16', truck: 'T-01', supplier: 'PetroPoint', gallons: 180.0, paid: 659, fair: 665 },
  { id: 3, date: '2026-12-15', truck: 'T-07', supplier: 'RoadStar Fuel', gallons: 96.5, paid: 399, fair: 357 },
  { id: 4, date: '2026-12-14', truck: 'T-11', supplier: 'Harbor Energy', gallons: 201.1, paid: 755, fair: 743 },
  { id: 5, date: '2026-12-12', truck: 'T-05', supplier: 'QuickFill', gallons: 150.3, paid: 643, fair: 555 },
  { id: 6, date: '2026-12-11', truck: 'T-02', supplier: 'PetroPoint', gallons: 188.7, paid: 688, fair: 697 },
  { id: 7, date: '2026-12-09', truck: 'T-09', supplier: 'RoadStar Fuel', gallons: 174.2, paid: 718, fair: 644 },
  { id: 8, date: '2026-12-08', truck: 'T-04', supplier: 'QuickFill', gallons: 205.8, paid: 874, fair: 761 },
  { id: 9, date: '2026-12-05', truck: 'T-12', supplier: 'Harbor Energy', gallons: 132.6, paid: 501, fair: 490 },
  { id: 10, date: '2026-12-04', truck: 'T-06', supplier: 'PetroPoint', gallons: 119.4, paid: 436, fair: 441 },
  { id: 11, date: '2026-12-02', truck: 'T-08', supplier: 'RoadStar Fuel', gallons: 167.9, paid: 689, fair: 620 },
  { id: 12, date: '2026-12-01', truck: 'T-10', supplier: 'QuickFill', gallons: 193.5, paid: 821, fair: 715 },
].map((row) => ({ ...row, overpaid: row.paid - row.fair }));

export default function Page() {
  const colors = useTexoChartColors();

  const totalPaid = monthly.reduce((sum, m) => sum + m.paid, 0);
  const totalFair = monthly.reduce((sum, m) => sum + m.fair, 0);
  const savings = totalPaid - totalFair;
  const november = monthly[4].paid - monthly[4].fair;
  const october = monthly[3].paid - monthly[3].fair;

  const money = (value: number) => formatTexoValue(value, 'currency', { digits: 0 });

  return (
    <TexoPageShell
      title="Fleet savings quest"
      description="Hunting down pricey fill-ups across 12 trucks, July 1 to December 17, 2026."
    >
      <TexoKpiRow
        items={[
          {
            label: 'Savings up for grabs',
            value: savings,
            format: 'currency',
            formatOptions: { digits: 0 },
            description: 'Paid above fair price',
            icon: <IconPigMoney size={18} />,
          },
          {
            label: 'Overpaid in November',
            value: november,
            format: 'currency',
            formatOptions: { digits: 0 },
            delta: november / october - 1,
            goodDirection: 'down',
            description: 'vs October',
          },
          {
            label: 'Price premium',
            value: savings / totalFair,
            format: 'percent',
            formatOptions: { digits: 1 },
            description: 'Above fair price',
          },
          {
            label: 'Fuel spend',
            value: totalPaid,
            format: 'currency',
            formatOptions: { digits: 0 },
            icon: <IconGasStation size={18} />,
          },
        ]}
      />

      <TexoSection
        title="Who to haggle with first"
        description="USD paid above fair price, by supplier"
      >
        <BaseBarsList
          data={overpaidBySupplier}
          barGap="xs"
          barColor="primary.2"
          barsLabel="Supplier"
          valueLabel="Overpaid"
          valueFormatter={money}
        />
      </TexoSection>

      <TexoSection
        title="Closing the gap"
        description="Monthly USD paid vs fair price (wholesale plus $0.35 per gallon). December is partial."
      >
        <BaseAreaChart
          h={260}
          data={monthly}
          dataKey="month"
          curveType="monotone"
          withLegend
          series={[
            { name: 'paid', label: 'Paid', color: colors[0] },
            { name: 'fair', label: 'Fair price', color: colors[1] },
          ]}
          valueFormatter={money}
        />
      </TexoSection>

      <TexoSection
        title="Recent fill-ups"
        description="December receipts, scored against that day's fair price"
        variant="plain"
      >
        <TexoTableView
          rows={fillUps}
          caption="Recent fill-ups"
          noun="fill-up"
          search={['truck', 'supplier']}
          dateKey="date"
          today={new Date('2026-12-18')}
          defaultSort={{ key: 'date', direction: 'desc' }}
          pageSize={8}
          columns={[
            { key: 'date', label: 'Date', format: 'date' },
            { key: 'truck', label: 'Truck' },
            { key: 'supplier', label: 'Supplier' },
            { key: 'gallons', label: 'Gallons', format: 'number', formatOptions: { digits: 1 } },
            { key: 'paid', label: 'Paid', format: 'currency' },
            {
              key: 'overpaid',
              label: 'Verdict',
              align: 'right',
              render: (row) => (
                <BaseBadge variant="light" color={row.overpaid > 0 ? 'red' : 'teal'}>
                  {row.overpaid > 0
                    ? `${money(row.overpaid)} over`
                    : `Nice catch, ${money(-row.overpaid)} under`}
                </BaseBadge>
              ),
            },
          ]}
        />
      </TexoSection>
    </TexoPageShell>
  );
}
