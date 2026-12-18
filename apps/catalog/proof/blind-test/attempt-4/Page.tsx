import {
  BaseAreaChart,
  BaseBarsList,
  BaseText,
  TexoKpiRow,
  TexoPageShell,
  TexoSection,
  TexoTableView,
  formatTexoValue,
  useTexoChartColors,
} from '@texo/ui';
import { IconGasStation, IconPigMoney, IconTrophy } from '@tabler/icons-react';

const monthly = [
  { month: 'Jul', paid: 14710, market: 15820 },
  { month: 'Aug', paid: 15090, market: 16430 },
  { month: 'Sep', paid: 13780, market: 15210 },
  { month: 'Oct', paid: 15320, market: 17040 },
  { month: 'Nov', paid: 14290, market: 16180 },
  { month: 'Dec 1-17', paid: 7810, market: 8940 },
];

const truckSavings = [
  { name: 'T-07 (reigning champ)', value: 1240 },
  { name: 'T-03', value: 1080 },
  { name: 'T-11', value: 960 },
  { name: 'T-01', value: 870 },
  { name: 'T-05', value: 790 },
];

const fillUps = [
  { id: 1, date: '2026-12-17', truck: 'T-07', supplier: 'QuickFill', gallons: 214, paid: 3.41, market: 3.89 },
  { id: 2, date: '2026-12-16', truck: 'T-03', supplier: 'Harbor Energy', gallons: 188, paid: 3.52, market: 3.88 },
  { id: 3, date: '2026-12-15', truck: 'T-09', supplier: 'RoadStar Fuel', gallons: 121, paid: 4.02, market: 3.87 },
  { id: 4, date: '2026-12-14', truck: 'T-11', supplier: 'PetroPoint', gallons: 196, paid: 3.55, market: 3.91 },
  { id: 5, date: '2026-12-12', truck: 'T-01', supplier: 'QuickFill', gallons: 175, paid: 3.49, market: 3.9 },
  { id: 6, date: '2026-12-10', truck: 'T-05', supplier: 'Harbor Energy', gallons: 203, paid: 3.58, market: 3.92 },
  { id: 7, date: '2026-12-08', truck: 'T-02', supplier: 'PetroPoint', gallons: 142, paid: 3.99, market: 3.91 },
  { id: 8, date: '2026-12-05', truck: 'T-07', supplier: 'QuickFill', gallons: 207, paid: 3.46, market: 3.93 },
];

const rows = fillUps.map((f) => ({ ...f, saved: (f.market - f.paid) * f.gallons }));

const totalSaved = monthly.reduce((sum, m) => sum + m.market - m.paid, 0);
const totalMarket = monthly.reduce((sum, m) => sum + m.market, 0);
const octSaved = monthly[3].market - monthly[3].paid;
const novSaved = monthly[4].market - monthly[4].paid;

export default function Page() {
  const colors = useTexoChartColors();

  return (
    <TexoPageShell
      title="The fleet piggy bank"
      description="Fuel savings against market price for 12 trucks, Jul 1 to Dec 17, 2026 (sample data)."
    >
      <TexoKpiRow
        items={[
          {
            label: 'Saved so far',
            value: totalSaved,
            format: 'currency',
            formatOptions: { digits: 0 },
            description: 'Cha-ching! Money still in your pocket',
            icon: <IconPigMoney size={18} />,
          },
          {
            label: 'Saved in November',
            value: novSaved,
            format: 'currency',
            formatOptions: { digits: 0 },
            delta: novSaved / octSaved - 1,
            goodDirection: 'up',
            description: 'vs October',
            icon: <IconTrophy size={18} />,
          },
          {
            label: 'Below market',
            value: totalSaved / totalMarket,
            format: 'percent',
            formatOptions: { digits: 1 },
            description: 'Average discount on fuel spend',
            icon: <IconGasStation size={18} />,
          },
        ]}
      />

      <TexoSection
        title="Mind the gap (the bigger, the better)"
        description="Monthly fuel spend in USD: what you paid vs market price. December is a partial month."
      >
        <BaseAreaChart
          h={260}
          data={monthly}
          dataKey="month"
          curveType="monotone"
          withLegend
          series={[
            { name: 'market', label: 'Market price', color: colors[1] },
            { name: 'paid', label: 'You paid', color: colors[0] },
          ]}
          valueFormatter={(v) => formatTexoValue(v, 'currency', { digits: 0 })}
        />
      </TexoSection>

      <TexoSection title="Thrifty truck leaderboard" description="Top 5 trucks by USD saved since Jul 1">
        <BaseBarsList
          data={truckSavings}
          barGap="xs"
          barsLabel="Truck"
          valueLabel="Saved"
          valueFormatter={(v) => formatTexoValue(v, 'currency', { digits: 0 })}
        />
      </TexoSection>

      <TexoSection
        variant="plain"
        title="Latest pit stops"
        description="Prices per gallon in USD. A negative number means that fill-up cost more than market."
      >
        <TexoTableView
          rows={rows}
          noun="fill-up"
          search={['truck', 'supplier']}
          dateKey="date"
          today={new Date('2026-12-17')}
          defaultSort={{ key: 'date', direction: 'desc' }}
          columns={[
            { key: 'date', label: 'Date', format: 'date' },
            { key: 'truck', label: 'Truck' },
            { key: 'supplier', label: 'Supplier' },
            { key: 'gallons', label: 'Gallons', format: 'integer' },
            { key: 'paid', label: 'Paid / gal', format: 'currency' },
            { key: 'market', label: 'Market / gal', format: 'currency' },
            {
              key: 'saved',
              label: 'Saved',
              format: 'currency',
              render: (row) => (
                <BaseText size="sm" fw={600} c={row.saved >= 0 ? 'teal' : 'red'}>
                  {formatTexoValue(row.saved, 'currency')}
                </BaseText>
              ),
            },
          ]}
        />
      </TexoSection>
    </TexoPageShell>
  );
}
