import {
  BaseAreaChart,
  BaseBadge,
  BaseBarsList,
  BaseButton,
  BaseCopyButton,
  BaseGroup,
  BaseProgress,
  BaseSimpleGrid,
  BaseStack,
  BaseText,
  TexoAsync,
  TexoKpiRow,
  TexoPageShell,
  TexoSection,
  TexoTableView,
  formatTexoValue,
} from '@texo/ui';
import {
  IconCheck,
  IconConfetti,
  IconGasStation,
  IconPigMoney,
  IconShare,
  IconTrophy,
} from '@tabler/icons-react';

// Sample data. Replace with the API client when it exists.
// "Saved" means the average pump price that day minus the price paid, times gallons.
const AS_OF = '2026-12-18';
const YEAR_GOAL = 48000;
const DAYS_LEFT = 13;
const DAYS_INTO_DECEMBER = 18;
const GALLONS = 191000;

const monthlySavings = [
  { month: 'Jan', saved: 2100 },
  { month: 'Feb', saved: 2650 },
  { month: 'Mar', saved: 3020 },
  { month: 'Apr', saved: 3400 },
  { month: 'May', saved: 3180 },
  { month: 'Jun', saved: 3900 },
  { month: 'Jul', saved: 4250 },
  { month: 'Aug', saved: 4610 },
  { month: 'Sep', saved: 4380 },
  { month: 'Oct', saved: 5220 },
  { month: 'Nov', saved: 5640 },
  { month: 'Dec 1-18', saved: 3490 },
];

const topDrivers = [
  { name: 'Maria Alvarez (T-03)', value: 6120 },
  { name: 'Dev Patel (T-07)', value: 5480 },
  { name: 'Sam Okafor (T-01)', value: 5010 },
  { name: 'Lena Fischer (T-11)', value: 4630 },
  { name: 'Marcus Reed (T-05)', value: 4290 },
  { name: 'Priya Nair (T-08)', value: 3940 },
  { name: 'Joe Tran (T-02)', value: 3610 },
  { name: 'Ana Souza (T-12)', value: 3280 },
];

const fillUps = [
  { id: 1, date: '2026-12-18', driver: 'Maria Alvarez', station: 'Harbor Energy', gallons: 196.4, paid: 3.41, pump: 3.79 },
  { id: 2, date: '2026-12-18', driver: 'Joe Tran', station: 'PetroPoint', gallons: 142.0, paid: 3.58, pump: 3.77 },
  { id: 3, date: '2026-12-17', driver: 'Dev Patel', station: 'Harbor Energy', gallons: 210.8, paid: 3.44, pump: 3.78 },
  { id: 4, date: '2026-12-17', driver: 'Marcus Reed', station: 'QuickFill', gallons: 118.5, paid: 3.92, pump: 3.78 },
  { id: 5, date: '2026-12-16', driver: 'Sam Okafor', station: 'RoadStar Fuel', gallons: 175.2, paid: 3.49, pump: 3.76 },
  { id: 6, date: '2026-12-16', driver: 'Lena Fischer', station: 'PetroPoint', gallons: 188.0, paid: 3.52, pump: 3.76 },
  { id: 7, date: '2026-12-15', driver: 'Priya Nair', station: 'Harbor Energy', gallons: 164.7, paid: 3.43, pump: 3.75 },
  { id: 8, date: '2026-12-15', driver: 'Ana Souza', station: 'QuickFill', gallons: 97.3, paid: 3.81, pump: 3.75 },
  { id: 9, date: '2026-12-14', driver: 'Maria Alvarez', station: 'RoadStar Fuel', gallons: 203.1, paid: 3.46, pump: 3.77 },
  { id: 10, date: '2026-12-13', driver: 'Dev Patel', station: 'PetroPoint', gallons: 181.6, paid: 3.55, pump: 3.79 },
  { id: 11, date: '2026-12-12', driver: 'Sam Okafor', station: 'Harbor Energy', gallons: 192.9, paid: 3.45, pump: 3.8 },
  { id: 12, date: '2026-12-11', driver: 'Joe Tran', station: 'RoadStar Fuel', gallons: 133.4, paid: 3.6, pump: 3.81 },
].map((row) => ({ ...row, saved: Math.round((row.pump - row.paid) * row.gallons * 100) / 100 }));

const money = (value: number) => formatTexoValue(value, 'currency', { digits: 0 });

export default function FleetSavingsPage() {
  // Stand-ins for the data hook's state.
  const loading = false;
  const error = undefined;

  const saved = monthlySavings.reduce((total, row) => total + row.saved, 0);
  const thisMonth = monthlySavings[monthlySavings.length - 1].saved;
  const toGo = Math.max(YEAR_GOAL - saved, 0);
  const goalShare = saved / YEAR_GOAL;
  const projected = saved + (thisMonth / DAYS_INTO_DECEMBER) * DAYS_LEFT;
  const onPace = projected >= YEAR_GOAL;
  const champion = topDrivers[0];

  const summary = `Our fleet has saved ${money(saved)} on fuel this year, ${formatTexoValue(goalShare, 'percent', { digits: 0 })} of our ${money(YEAR_GOAL)} goal. Top saver: ${champion.name} with ${money(champion.value)}.`;

  return (
    <TexoPageShell
      title="The Piggy Bank"
      description={`Fleet fuel savings against average pump prices, 12 trucks, Jan 1 to ${formatTexoValue(AS_OF, 'date')}.`}
      actions={
        <BaseCopyButton value={summary} timeout={2000}>
          {({ copied, copy }) => (
            <BaseButton leftSection={copied ? <IconCheck size={16} /> : <IconShare size={16} />} onClick={copy}>
              {copied ? 'Copied, go brag' : 'Copy bragging rights'}
            </BaseButton>
          )}
        </BaseCopyButton>
      }
    >
      <TexoKpiRow
        loading={loading}
        items={[
          {
            label: 'Saved this year',
            value: saved,
            format: 'currency',
            formatOptions: { digits: 0 },
            delta: 0.28,
            goodDirection: 'up',
            description: 'vs same dates in 2025',
            icon: <IconPigMoney size={18} />,
          },
          {
            label: 'Saved in December',
            value: thisMonth,
            format: 'currency',
            formatOptions: { digits: 0 },
            delta: 0.03,
            goodDirection: 'up',
            description: 'vs Nov 1 to 18',
            icon: <IconConfetti size={18} />,
          },
          {
            label: 'Saved per gallon',
            value: saved / GALLONS,
            format: 'currency',
            description: `Across ${formatTexoValue(GALLONS, 'integer')} gallons`,
            icon: <IconGasStation size={18} />,
          },
        ]}
      />

      <TexoSection title={`Road to ${money(YEAR_GOAL)}`} description="This year's savings goal">
        <TexoAsync loading={loading} error={error} rows={2}>
          <BaseStack gap="xs">
            <BaseGroup justify="space-between">
              <BaseText fw={700}>
                {toGo > 0 ? `${money(toGo)} to go. So close you can smell the diesel.` : 'Goal smashed. Cue the confetti.'}
              </BaseText>
              <BaseBadge variant="light" color={onPace ? 'teal' : 'yellow'}>
                {onPace ? 'On pace' : 'Behind pace'}
              </BaseBadge>
            </BaseGroup>
            <BaseProgress
              value={Math.min(goalShare * 100, 100)}
              size="xl"
              striped
              animated
              aria-label="Share of yearly savings goal reached"
            />
            <BaseText size="sm" c="dimmed">
              {formatTexoValue(goalShare, 'percent', { digits: 0 })} there with {DAYS_LEFT} days left. At December's pace
              we finish near {money(projected)}.
            </BaseText>
          </BaseStack>
        </TexoAsync>
      </TexoSection>

      <BaseSimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        <TexoSection title="The pile keeps growing" description="USD saved per month, 2026">
          <TexoAsync loading={loading} error={error} empty={monthlySavings.length === 0} emptyTitle="No savings yet">
            <BaseAreaChart
              h={340}
              data={monthlySavings}
              dataKey="month"
              curveType="monotone"
              withGradient
              series={[{ name: 'saved', label: 'Saved', color: 'primary.6' }]}
              valueFormatter={money}
            />
          </TexoAsync>
        </TexoSection>

        <TexoSection
          title="Hall of fame"
          description="Top 8 of 12 drivers, saved this year"
          actions={
            <BaseBadge variant="light" leftSection={<IconTrophy size={14} />}>
              Champ: {champion.name.split(' ')[0]}
            </BaseBadge>
          }
        >
          <TexoAsync loading={loading} error={error} empty={topDrivers.length === 0} emptyTitle="No drivers ranked yet">
            <BaseBarsList
              data={topDrivers}
              barGap="xs"
              barsLabel="Driver"
              valueLabel="Saved"
              valueFormatter={money}
            />
          </TexoAsync>
        </TexoSection>
      </BaseSimpleGrid>

      <TexoSection variant="plain" title="Latest fill-ups" description="Wins and whoopsies, price per gallon">
        <TexoTableView
          rows={fillUps}
          loading={loading}
          error={error}
          noun="fill-up"
          caption="Latest fill-ups and the amount saved on each"
          search={['driver', 'station']}
          pageSize={8}
          defaultSort={{ key: 'date', direction: 'desc' }}
          emptyTitle="No fill-ups yet"
          columns={[
            { key: 'date', label: 'Date', format: 'date' },
            { key: 'driver', label: 'Driver' },
            { key: 'station', label: 'Station' },
            { key: 'gallons', label: 'Gallons', format: 'number', formatOptions: { digits: 1 } },
            { key: 'paid', label: 'Paid', format: 'currency' },
            { key: 'pump', label: 'Pump average', format: 'currency' },
            {
              key: 'saved',
              label: 'Saved',
              format: 'currency',
              render: (row) => (
                <BaseBadge variant="light" color={row.saved >= 0 ? 'teal' : 'red'}>
                  {row.saved >= 0 ? formatTexoValue(row.saved, 'currency') : `${formatTexoValue(-row.saved, 'currency')} over`}
                </BaseBadge>
              ),
            },
          ]}
        />
      </TexoSection>
    </TexoPageShell>
  );
}
