import {
  BaseBadge,
  BaseBarChart,
  BaseBarsList,
  BaseGroup,
  BaseProgress,
  BaseSimpleGrid,
  BaseStack,
  BaseText,
  BaseThemeIcon,
  TexoKpiRow,
  TexoPageShell,
  TexoSection,
  TexoTableView,
  formatTexoValue,
} from '@texo/ui';
import { IconConfetti, IconGasStation, IconPigMoney, IconTrophy } from '@tabler/icons-react';

const TODAY = '2026-12-18';
const YEAR_GOAL = 27000;

const monthlySavings = [
  { month: 'Jan', saved: 1480 },
  { month: 'Feb', saved: 1620 },
  { month: 'Mar', saved: 1890 },
  { month: 'Apr', saved: 2050 },
  { month: 'May', saved: 1940 },
  { month: 'Jun', saved: 2210 },
  { month: 'Jul', saved: 2380 },
  { month: 'Aug', saved: 2290 },
  { month: 'Sep', saved: 2560 },
  { month: 'Oct', saved: 2840 },
  { month: 'Nov', saved: 3010 },
  { month: 'Dec', saved: 1870 },
];

const savedThisYear = monthlySavings.reduce((total, m) => total + m.saved, 0);
const savedThisMonth = monthlySavings[monthlySavings.length - 1].saved;
const toGo = Math.max(YEAR_GOAL - savedThisYear, 0);
const goalShare = Math.min(savedThisYear / YEAR_GOAL, 1);

const topTrucks = [
  { name: 'T-03 · Dev Patel', value: 3480 },
  { name: 'T-07 · Maria Lopez', value: 3120 },
  { name: 'T-01 · Sam Okafor', value: 2870 },
  { name: 'T-11 · Jin Park', value: 2610 },
  { name: 'T-05 · Ana Ruiz', value: 2390 },
  { name: 'T-09 · Chris Bell', value: 2240 },
  { name: 'T-02 · Priya Shah', value: 2050 },
  { name: 'T-12 · Leo Martin', value: 1890 },
];

const fillUps = [
  { id: 1, date: '2026-12-18', truck: 'T-03', driver: 'Dev Patel', station: 'QuickFill', gallons: 184.2, saved: 71.84 },
  { id: 2, date: '2026-12-17', truck: 'T-07', driver: 'Maria Lopez', station: 'Harbor Energy', gallons: 162.5, saved: 58.5 },
  { id: 3, date: '2026-12-17', truck: 'T-05', driver: 'Ana Ruiz', station: 'RoadStar Fuel', gallons: 98.4, saved: -12.79 },
  { id: 4, date: '2026-12-16', truck: 'T-01', driver: 'Sam Okafor', station: 'PetroPoint', gallons: 201.0, saved: 66.33 },
  { id: 5, date: '2026-12-15', truck: 'T-11', driver: 'Jin Park', station: 'Harbor Energy', gallons: 175.8, saved: 80.87 },
  { id: 6, date: '2026-12-15', truck: 'T-09', driver: 'Chris Bell', station: 'QuickFill', gallons: 143.6, saved: 35.9 },
  { id: 7, date: '2026-12-14', truck: 'T-02', driver: 'Priya Shah', station: 'PetroPoint', gallons: 156.1, saved: 49.95 },
  { id: 8, date: '2026-12-12', truck: 'T-12', driver: 'Leo Martin', station: 'RoadStar Fuel', gallons: 120.7, saved: -8.45 },
  { id: 9, date: '2026-12-11', truck: 'T-03', driver: 'Dev Patel', station: 'Harbor Energy', gallons: 190.3, saved: 87.54 },
  { id: 10, date: '2026-12-10', truck: 'T-07', driver: 'Maria Lopez', station: 'QuickFill', gallons: 168.9, saved: 55.74 },
  { id: 11, date: '2026-12-09', truck: 'T-01', driver: 'Sam Okafor', station: 'Harbor Energy', gallons: 182.4, saved: 74.78 },
  { id: 12, date: '2026-12-08', truck: 'T-05', driver: 'Ana Ruiz', station: 'PetroPoint', gallons: 134.0, saved: 32.16 },
];

const money = (value: number) => formatTexoValue(value, 'currency', { digits: 0 });

export default function FleetSavingsPage() {
  return (
    <TexoPageShell
      title="Fleet savings"
      description="Money your 12 trucks kept by paying less than the local average pump price, Jan 1 to Dec 18, 2026."
    >
      <TexoKpiRow
        items={[
          {
            label: 'Saved in 2026',
            value: savedThisYear,
            format: 'currency',
            formatOptions: { digits: 0 },
            delta: 0.31,
            goodDirection: 'up',
            description: 'vs same dates in 2025',
            icon: <IconPigMoney size={18} />,
          },
          {
            label: 'Saved in December',
            value: savedThisMonth,
            format: 'currency',
            formatOptions: { digits: 0 },
            delta: 0.04,
            goodDirection: 'up',
            description: 'vs Nov 1 to 18',
            icon: <IconConfetti size={18} />,
          },
          {
            label: 'Smart fill-ups',
            value: 0.78,
            format: 'percent',
            formatOptions: { digits: 0 },
            delta: 0.06,
            goodDirection: 'up',
            description: 'Paid below the local average',
            icon: <IconGasStation size={18} />,
          },
        ]}
      />

      <TexoSection title={`Road to ${money(YEAR_GOAL)}`} description="The 2026 savings goal">
        <BaseStack gap="sm">
          <BaseGroup justify="space-between">
            <BaseText fw={700} fz="lg">
              {toGo > 0 ? `Only ${money(toGo)} to go. So close!` : 'Goal smashed. Take a bow!'}
            </BaseText>
            <BaseBadge variant="light" color="teal" size="lg">
              {formatTexoValue(goalShare, 'percent', { digits: 0 })} there
            </BaseBadge>
          </BaseGroup>
          <BaseProgress value={goalShare * 100} size="xl" striped animated aria-label="Progress to the 2026 savings goal" />
          <BaseText size="sm" c="dimmed">
            13 days left in the year. December's pace so far is enough to get there.
          </BaseText>
        </BaseStack>
      </TexoSection>

      <BaseSimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        <TexoSection title="Savings by month" description="USD saved. December runs through the 18th.">
          <BaseBarChart
            h={320}
            data={monthlySavings}
            dataKey="month"
            series={[{ name: 'saved', label: 'Saved', color: 'primary.6' }]}
            valueFormatter={money}
          />
        </TexoSection>

        <TexoSection title="Savings leaderboard" description="Top 8 trucks in 2026">
          <BaseStack gap="sm">
            <BaseGroup gap="sm" wrap="nowrap">
              <BaseThemeIcon variant="light" color="yellow" size="lg">
                <IconTrophy size={18} />
              </BaseThemeIcon>
              <BaseText size="sm" fw={600}>
                Dev Patel wears the crown with {money(topTrucks[0].value)} saved.
              </BaseText>
            </BaseGroup>
            <BaseBarsList
              data={topTrucks}
              barGap="xs"
              barHeight={28}
              barsLabel="Truck and driver"
              valueLabel="Saved"
              valueFormatter={money}
            />
          </BaseStack>
        </TexoSection>
      </BaseSimpleGrid>

      <TexoSection variant="plain" title="Latest fill-ups" description="Savings on each stop against that day's local average price.">
        <TexoTableView
          rows={fillUps}
          noun="fill-up"
          caption="Latest fill-ups and the amount saved on each"
          search={['truck', 'driver', 'station']}
          dateKey="date"
          today={new Date(TODAY)}
          defaultSort={{ key: 'date', direction: 'desc' }}
          pageSize={8}
          columns={[
            { key: 'date', label: 'Date', format: 'date' },
            { key: 'truck', label: 'Truck' },
            { key: 'driver', label: 'Driver' },
            { key: 'station', label: 'Station' },
            { key: 'gallons', label: 'Gallons', format: 'number', formatOptions: { digits: 1 } },
            {
              key: 'saved',
              label: 'Saved',
              format: 'currency',
              render: (row) => (
                <BaseBadge variant="light" color={row.saved > 0 ? 'teal' : 'red'}>
                  {row.saved > 0
                    ? `Saved ${formatTexoValue(row.saved, 'currency')}`
                    : `Over ${formatTexoValue(-row.saved, 'currency')}`}
                </BaseBadge>
              ),
            },
          ]}
        />
      </TexoSection>
    </TexoPageShell>
  );
}
