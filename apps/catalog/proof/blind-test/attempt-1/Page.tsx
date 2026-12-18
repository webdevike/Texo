import {
  BaseBadge,
  BaseBarChart,
  BaseBarsList,
  BaseGrid,
  BaseGroup,
  BaseProgress,
  BaseStack,
  BaseText,
  TexoKpiRow,
  TexoPageShell,
  TexoSection,
  TexoTableView,
  formatTexoValue,
} from '@texo/ui';
import { IconConfetti, IconGasStation, IconPigMoney, IconTrophy } from '@tabler/icons-react';

// Sample data. "Saved" is the average local pump price that day minus the price paid, times gallons.
const AS_OF = '2026-12-18';
const GOAL = 30000;
const DAYS_LEFT = 13;
const DECEMBER_DAYS_SO_FAR = 18;

const monthly = [
  { month: 'Jan', saved: 1640, gallons: 9100 },
  { month: 'Feb', saved: 1720, gallons: 9000 },
  { month: 'Mar', saved: 1980, gallons: 9900 },
  { month: 'Apr', saved: 2110, gallons: 10200 },
  { month: 'May', saved: 2260, gallons: 10400 },
  { month: 'Jun', saved: 2480, gallons: 10900 },
  { month: 'Jul', saved: 2350, gallons: 10600 },
  { month: 'Aug', saved: 2590, gallons: 11200 },
  { month: 'Sep', saved: 2720, gallons: 11100 },
  { month: 'Oct', saved: 2980, gallons: 11700 },
  { month: 'Nov', saved: 3140, gallons: 11900 },
  { month: 'Dec 1-18', saved: 1870, gallons: 6900 },
];

// The same periods of 2025.
const lastYear = { saved: 22450, decemberToDate: 1520, perGallon: 0.198 };

const leaderboard = [
  { name: 'Priya Shah, T-04', value: 5120 },
  { name: 'Marcus Lee, T-01', value: 4480 },
  { name: 'Dev Patel, T-03', value: 4010 },
  { name: 'Ana Ruiz, T-07', value: 3690 },
  { name: 'Sam Okafor, T-02', value: 3220 },
  { name: 'Jo Nguyen, T-05', value: 2870 },
  { name: 'Luis Ortega, T-08', value: 2410 },
  { name: 'Kim Novak, T-06', value: 2040 },
];

const fillUps = [
  { id: 1, date: '2026-12-18', driver: 'Priya Shah', station: 'PetroPoint, Fresno', gallons: 188.4, saved: 71.59 },
  { id: 2, date: '2026-12-18', driver: 'Kim Novak', station: 'QuickFill, Merced', gallons: 142.0, saved: -11.36 },
  { id: 3, date: '2026-12-17', driver: 'Marcus Lee', station: 'Harbor Energy, Stockton', gallons: 201.5, saved: 64.48 },
  { id: 4, date: '2026-12-17', driver: 'Dev Patel', station: 'RoadStar Fuel, Modesto', gallons: 176.2, saved: 49.34 },
  { id: 5, date: '2026-12-16', driver: 'Ana Ruiz', station: 'PetroPoint, Fresno', gallons: 164.8, saved: 57.68 },
  { id: 6, date: '2026-12-16', driver: 'Sam Okafor', station: 'Harbor Energy, Stockton', gallons: 193.1, saved: 44.41 },
  { id: 7, date: '2026-12-15', driver: 'Jo Nguyen', station: 'QuickFill, Merced', gallons: 120.6, saved: 9.65 },
  { id: 8, date: '2026-12-15', driver: 'Luis Ortega', station: 'RoadStar Fuel, Modesto', gallons: 155.3, saved: 31.06 },
  { id: 9, date: '2026-12-14', driver: 'Priya Shah', station: 'Harbor Energy, Stockton', gallons: 210.0, saved: 81.9 },
  { id: 10, date: '2026-12-13', driver: 'Marcus Lee', station: 'PetroPoint, Fresno', gallons: 182.7, saved: 62.12 },
  { id: 11, date: '2026-12-12', driver: 'Dev Patel', station: 'QuickFill, Merced', gallons: 98.9, saved: -5.93 },
  { id: 12, date: '2026-12-11', driver: 'Ana Ruiz', station: 'RoadStar Fuel, Modesto', gallons: 171.4, saved: 46.28 },
];

const money = (value: number) => formatTexoValue(value, 'currency', { digits: 0 });

const sum = (key: 'saved' | 'gallons') => monthly.reduce((total, row) => total + row[key], 0);

export default function FleetSavingsPage() {
  const saved = sum('saved');
  const perGallon = saved / sum('gallons');
  const december = monthly[monthly.length - 1].saved;
  const toGo = GOAL - saved;
  const projected = saved + (december / DECEMBER_DAYS_SO_FAR) * DAYS_LEFT;
  const goalShare = saved / GOAL;

  return (
    <TexoPageShell
      title="Fleet savings"
      description="What 8 trucks kept in the piggy bank by beating the average pump price, Jan 1 to Dec 18, 2026."
    >
      <TexoKpiRow
        items={[
          {
            label: 'Saved in 2026',
            value: saved,
            format: 'currency',
            formatOptions: { digits: 0 },
            delta: saved / lastYear.saved - 1,
            goodDirection: 'up',
            description: 'vs same period of 2025',
            icon: <IconPigMoney size={18} />,
          },
          {
            label: 'Saved in December',
            value: december,
            format: 'currency',
            formatOptions: { digits: 0 },
            delta: december / lastYear.decemberToDate - 1,
            goodDirection: 'up',
            description: 'vs Dec 1-18, 2025',
            icon: <IconConfetti size={18} />,
          },
          {
            label: 'Saved per gallon',
            value: perGallon,
            format: 'currency',
            formatOptions: { digits: 2 },
            delta: perGallon / lastYear.perGallon - 1,
            goodDirection: 'up',
            description: 'vs same period of 2025',
            icon: <IconGasStation size={18} />,
          },
        ]}
      />

      <TexoSection title={`The race to ${money(GOAL)}`} description="This year's savings goal">
        <BaseStack gap="xs">
          <BaseGroup justify="space-between">
            <BaseText fz="xl" fw={700}>
              {money(toGo)} to go, {DAYS_LEFT} days left
            </BaseText>
            <BaseBadge variant="light" color="yellow" size="lg">
              Photo finish
            </BaseBadge>
          </BaseGroup>
          <BaseProgress value={goalShare * 100} size="xl" aria-label="Share of the 2026 savings goal reached" />
          <BaseText size="sm" c="dimmed">
            {formatTexoValue(goalShare, 'percent')} of the way there. At December's pace we finish near {money(projected)}.
            Saving {money(toGo / DAYS_LEFT)} a day gets us over the line.
          </BaseText>
        </BaseStack>
      </TexoSection>

      <BaseGrid gap="md">
        <BaseGrid.Col span={{ base: 12, md: 7 }}>
          <TexoSection title="Piggy bank, month by month" description="USD saved each month of 2026. December is still filling up.">
            <BaseBarChart
              h={320}
              data={monthly}
              dataKey="month"
              series={[{ name: 'saved', label: 'Saved', color: 'primary.6' }]}
              valueFormatter={money}
            />
          </TexoSection>
        </BaseGrid.Col>
        <BaseGrid.Col span={{ base: 12, md: 5 }}>
          <TexoSection title="Savings leaderboard" description="Who hunts down the best pumps">
            <BaseStack gap="sm">
              <BaseGroup gap="xs">
                <IconTrophy size={18} />
                <BaseText size="sm" fw={600}>
                  Priya takes the crown, {money(leaderboard[0].value - leaderboard[1].value)} ahead of Marcus
                </BaseText>
              </BaseGroup>
              <BaseBarsList
                data={leaderboard}
                barGap="xs"
                barsLabel="Driver and truck"
                valueLabel="Saved in 2026"
                valueFormatter={money}
              />
            </BaseStack>
          </TexoSection>
        </BaseGrid.Col>
      </BaseGrid>

      <TexoSection
        variant="plain"
        title="Latest fill-ups"
        description="Saved compares the price paid with that day's average local pump price."
      >
        <TexoTableView
          rows={fillUps}
          noun="fill-up"
          caption="Latest fill-ups and what each one saved"
          search={['driver', 'station']}
          dateKey="date"
          today={new Date(AS_OF)}
          defaultSort={{ key: 'date', direction: 'desc' }}
          pageSize={8}
          columns={[
            { key: 'date', label: 'Date', format: 'date' },
            { key: 'driver', label: 'Driver' },
            { key: 'station', label: 'Station' },
            { key: 'gallons', label: 'Gallons', format: 'number', formatOptions: { digits: 1 } },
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
