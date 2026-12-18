import {
  BaseAreaChart,
  BaseBadge,
  BaseBarChart,
  BaseBarsList,
  BaseButton,
  BaseGrid,
  BaseSegmentedControl,
  BaseSemiCircleProgress,
  BaseStack,
  BaseText,
  TexoKpiRow,
  TexoPageShell,
  TexoSection,
  TexoTableView,
  baseNotifications,
  formatTexoValue,
  useBaseInputState,
  useTexoChartColors,
} from '@texo/ui';
import { IconConfetti, IconGasStation, IconPigMoney, IconTargetArrow, IconTrophy } from '@tabler/icons-react';

// Sample data until the API client exists.
// "Saved" means (area average price - price paid) x gallons.
const TODAY = '2026-12-18';
const DAYS_LEFT = 13;
const DECEMBER_DAYS = 18;
const YEAR_GOAL = 30000;
const SAVED_SAME_PERIOD_2025 = 22600;
const SAVED_NOV_1_TO_18 = 1960;
const GALLONS_2026 = 118400;
const SHARE_BELOW_AVERAGE = 0.78;

const monthlySavings = [
  { month: 'Jan', saved: 1420 },
  { month: 'Feb', saved: 1580 },
  { month: 'Mar', saved: 1910 },
  { month: 'Apr', saved: 2050 },
  { month: 'May', saved: 2340 },
  { month: 'Jun', saved: 2210 },
  { month: 'Jul', saved: 2480 },
  { month: 'Aug', saved: 2760 },
  { month: 'Sep', saved: 2630 },
  { month: 'Oct', saved: 3120 },
  { month: 'Nov', saved: 3380 },
  { month: 'Dec', saved: 2140 },
];

const runningSavings = monthlySavings.map(({ month }, index) => ({
  month,
  total: monthlySavings.slice(0, index + 1).reduce((sum, m) => sum + m.saved, 0),
}));

const savedThisYear = runningSavings[runningSavings.length - 1].total;
const savedThisMonth = monthlySavings[monthlySavings.length - 1].saved;
const projected = savedThisYear + (savedThisMonth / DECEMBER_DAYS) * DAYS_LEFT;
const toGo = Math.max(YEAR_GOAL - savedThisYear, 0);
const shortfall = YEAR_GOAL - projected;

const driverSavings = [
  { name: 'Priya Nair (T-03)', value: 5240 },
  { name: 'Marcus Bell (T-01)', value: 4610 },
  { name: 'Dana Okafor (T-07)', value: 4180 },
  { name: 'Luis Ortega (T-05)', value: 3720 },
  { name: 'Aisha Rahman (T-02)', value: 3390 },
  { name: 'Tom Becker (T-08)', value: 2910 },
  { name: 'Jun Park (T-04)', value: 2320 },
  { name: 'Sam Whitfield (T-06)', value: 1650 },
];

const fillUps = [
  { id: 1, date: '2026-12-18', driver: 'Priya Nair', station: 'QuickFill', gallons: 188.4, paid: 3.41, average: 3.72 },
  { id: 2, date: '2026-12-18', driver: 'Sam Whitfield', station: 'RoadStar Fuel', gallons: 142.0, paid: 3.89, average: 3.70 },
  { id: 3, date: '2026-12-17', driver: 'Marcus Bell', station: 'PetroPoint', gallons: 205.6, paid: 3.48, average: 3.74 },
  { id: 4, date: '2026-12-17', driver: 'Dana Okafor', station: 'Harbor Energy', gallons: 176.2, paid: 3.52, average: 3.71 },
  { id: 5, date: '2026-12-16', driver: 'Luis Ortega', station: 'QuickFill', gallons: 161.8, paid: 3.45, average: 3.69 },
  { id: 6, date: '2026-12-16', driver: 'Aisha Rahman', station: 'PetroPoint', gallons: 193.0, paid: 3.55, average: 3.73 },
  { id: 7, date: '2026-12-15', driver: 'Tom Becker', station: 'RoadStar Fuel', gallons: 120.5, paid: 3.81, average: 3.72 },
  { id: 8, date: '2026-12-15', driver: 'Jun Park', station: 'QuickFill', gallons: 154.9, paid: 3.50, average: 3.68 },
  { id: 9, date: '2026-12-12', driver: 'Priya Nair', station: 'Harbor Energy', gallons: 211.3, paid: 3.43, average: 3.75 },
  { id: 10, date: '2026-12-11', driver: 'Marcus Bell', station: 'QuickFill', gallons: 198.7, paid: 3.47, average: 3.70 },
  { id: 11, date: '2026-12-09', driver: 'Dana Okafor', station: 'PetroPoint', gallons: 183.4, paid: 3.51, average: 3.76 },
  { id: 12, date: '2026-12-08', driver: 'Sam Whitfield', station: 'Harbor Energy', gallons: 137.6, paid: 3.66, average: 3.73 },
  { id: 13, date: '2026-12-05', driver: 'Luis Ortega', station: 'RoadStar Fuel', gallons: 169.0, paid: 3.58, average: 3.74 },
  { id: 14, date: '2026-12-03', driver: 'Aisha Rahman', station: 'QuickFill', gallons: 180.2, paid: 3.49, average: 3.71 },
].map((f) => ({ ...f, saved: Math.round((f.average - f.paid) * f.gallons * 100) / 100 }));

const money = (value: number) => formatTexoValue(value, 'currency', { digits: 0 });

export default function FleetSavings() {
  const colors = useTexoChartColors();
  const [view, setView] = useBaseInputState('By month');

  return (
    <TexoPageShell
      title="The Savings Party"
      description={`What 8 trucks saved against area average fuel prices, Jan 1 to ${formatTexoValue(TODAY, 'date')}.`}
      actions={
        <BaseButton
          leftSection={<IconConfetti size={16} />}
          onClick={() =>
            baseNotifications.show({
              title: 'Virtual high-five!',
              message: `Priya Nair leads the fleet with ${money(driverSavings[0].value)} saved this year. Pass it on.`,
              color: 'grape',
              icon: <IconConfetti size={18} />,
            })
          }
        >
          Cheer the leader
        </BaseButton>
      }
    >
      <TexoKpiRow
        items={[
          {
            label: 'Saved in 2026',
            value: savedThisYear,
            format: 'currency',
            formatOptions: { digits: 0 },
            delta: savedThisYear / SAVED_SAME_PERIOD_2025 - 1,
            goodDirection: 'up',
            description: 'vs same dates in 2025',
            icon: <IconPigMoney size={18} />,
          },
          {
            label: 'December so far',
            value: savedThisMonth,
            format: 'currency',
            formatOptions: { digits: 0 },
            delta: savedThisMonth / SAVED_NOV_1_TO_18 - 1,
            goodDirection: 'up',
            description: 'vs Nov 1 to 18',
          },
          {
            label: 'Saved per gallon',
            value: savedThisYear / GALLONS_2026,
            format: 'currency',
            description: `${formatTexoValue(GALLONS_2026, 'integer')} gallons this year`,
            icon: <IconGasStation size={18} />,
          },
          {
            label: 'Smart fill-ups',
            value: SHARE_BELOW_AVERAGE,
            format: 'percent',
            description: 'Paid below the area average',
            icon: <IconTargetArrow size={18} />,
          },
        ]}
      />

      <BaseGrid gap="md">
        <BaseGrid.Col span={{ base: 12, md: 8 }}>
          <TexoSection
            title="Watch the piggy bank grow"
            description="USD saved against area average prices. December is a partial month."
            actions={<BaseSegmentedControl size="xs" data={['By month', 'Running total']} value={view} onChange={setView} />}
          >
            {view === 'By month' ? (
              <BaseBarChart
                h={280}
                data={monthlySavings}
                dataKey="month"
                series={[{ name: 'saved', label: 'Saved', color: colors[0] }]}
                valueFormatter={money}
              />
            ) : (
              <BaseAreaChart
                h={280}
                data={runningSavings}
                dataKey="month"
                withGradient
                series={[{ name: 'total', label: 'Saved so far', color: colors[0] }]}
                referenceLines={[{ y: YEAR_GOAL, label: `Goal ${money(YEAR_GOAL)}`, color: 'orange.6' }]}
                yAxisProps={{ domain: [0, 32000], width: 70 }}
                valueFormatter={money}
              />
            )}
          </TexoSection>
        </BaseGrid.Col>
        <BaseGrid.Col span={{ base: 12, md: 4 }}>
          <TexoSection title="Road to $30K" description="2026 savings goal">
            <BaseStack gap="xs" align="center">
              <BaseSemiCircleProgress
                value={Math.min((savedThisYear / YEAR_GOAL) * 100, 100)}
                size={220}
                thickness={20}
                filledSegmentColor="primary"
                label={formatTexoValue(savedThisYear / YEAR_GOAL, 'percent', { digits: 0 })}
              />
              <BaseText size="lg" fw={700} ta="center">
                {toGo > 0 ? `${money(toGo)} to go, ${DAYS_LEFT} days left` : 'Goal smashed!'}
              </BaseText>
              <BaseText size="sm" c="dimmed" ta="center">
                {shortfall > 0
                  ? `Photo finish: at December's pace we land about ${money(shortfall)} short. Every cheap gallon counts.`
                  : "At December's pace we cross the line before New Year."}
              </BaseText>
            </BaseStack>
          </TexoSection>
        </BaseGrid.Col>
      </BaseGrid>

      <TexoSection
        title="Leaderboard of legends"
        description="Who saved the most in 2026"
        actions={
          <BaseBadge variant="light" color="orange" leftSection={<IconTrophy size={14} />}>
            Priya leads
          </BaseBadge>
        }
      >
        <BaseBarsList
          data={driverSavings}
          barGap="xs"
          barsLabel="Driver"
          valueLabel="Saved"
          valueFormatter={money}
        />
      </TexoSection>

      <TexoSection
        variant="plain"
        title="Fresh from the pump"
        description="Latest December fill-ups. Red means we paid more than the area average."
      >
        <TexoTableView
          rows={fillUps}
          noun="fill-up"
          search={['driver', 'station']}
          dateKey="date"
          today={new Date(TODAY)}
          defaultSort={{ key: 'date', direction: 'desc' }}
          columns={[
            { key: 'date', label: 'Date', format: 'date' },
            { key: 'driver', label: 'Driver' },
            { key: 'station', label: 'Station' },
            { key: 'gallons', label: 'Gallons', format: 'number', formatOptions: { digits: 1 } },
            { key: 'paid', label: 'Paid per gal', format: 'currency' },
            { key: 'average', label: 'Area average', format: 'currency' },
            {
              key: 'saved',
              label: 'Saved',
              format: 'currency',
              render: (row) => (
                <BaseBadge variant="light" color={row.saved >= 0 ? 'teal' : 'red'}>
                  {formatTexoValue(row.saved, 'currency')}
                </BaseBadge>
              ),
            },
          ]}
        />
      </TexoSection>
    </TexoPageShell>
  );
}
