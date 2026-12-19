import {
  Alert,
  Badge,
  Card,
  Group,
  Progress,
  RingProgress,
  SimpleGrid,
  Stack,
  Text,
} from '@mantine/core';
import {
  TexoErrorState,
  TexoPageShell,
  TexoSection,
  TexoTableView,
  formatTexoValue,
} from '@texo/ui';
import type { TexoTableViewColumn } from '@texo/ui';
import { Link, href, useMe, useNavigate, useRows } from '@fuel/api';
import type { Truck } from '@fuel/api';

const DAY_MS = 24 * 60 * 60 * 1000;
const DAYS = 30;
const TOP = 5;
// Efficiency (how little a truck pays over the fair price per gallon) weighs double the fair-price share.
const PRICE_WEIGHT = 2;
const FAIR_WEIGHT = 1;
const TOTAL_WEIGHT = PRICE_WEIGHT + FAIR_WEIGHT;

const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const day = (date: string) => formatTexoValue(date, 'date');
const usd = (n: number, digits = 2) =>
  formatTexoValue(n, 'currency', { digits });
const percent = (share: number) => `${Math.round(share * 100)}%`;
const scoreColor = (score: number) =>
  score >= 70 ? 'teal' : score >= 40 ? 'yellow' : 'red';

type Row = Truck & {
  rank: number;
  fills: number;
  gallons: number;
  overpaid: number;
  perGallon: number;
  fairShare: number;
  score: number;
};

const columns: TexoTableViewColumn<Row>[] = [
  {
    key: 'rank',
    label: 'Rank',
    width: '6rem',
    render: (r) =>
      r.rank <= TOP ? (
        <Badge variant="light" color="primary">
          #{r.rank}
        </Badge>
      ) : (
        `#${r.rank}`
      ),
  },
  { key: 'name', label: 'Truck', width: '6rem' },
  { key: 'fleet', label: 'Fleet' },
  { key: 'dispatcher', label: 'Dispatcher' },
  { key: 'fills', label: 'Fills', format: 'integer' },
  { key: 'gallons', label: 'Gallons', format: 'integer' },
  {
    key: 'perGallon',
    label: 'Over fair/gal',
    format: 'currency',
    formatOptions: { digits: 2 },
  },
  {
    key: 'fairShare',
    label: 'Gallons at fair price',
    render: (r) => percent(r.fairShare),
  },
  {
    key: 'score',
    label: 'Score',
    width: '10rem',
    render: (r) => (
      <Group gap="xs" wrap="nowrap">
        <Progress
          value={r.score}
          color={scoreColor(r.score)}
          size="sm"
          w={72}
          aria-label={`${r.name}: score ${r.score} of 100`}
        />
        <Text size="sm" fw={600}>
          {r.score}
        </Text>
      </Group>
    ),
  },
];

export default function TruckScores() {
  const me = useMe();
  const navigate = useNavigate();
  const {
    data: trucks = [],
    loading: trucksLoading,
    error: trucksError,
  } = useRows('trucks', { mine: true });
  const {
    data: invoices = [],
    loading: invoicesLoading,
    error: invoicesError,
  } = useRows('invoices', { mine: true });
  const error = trucksError ?? invoicesError;
  const loading =
    (trucksLoading && trucks.length === 0) ||
    (invoicesLoading && invoices.length === 0);

  // The window is the 30 days ending on the latest invoice in the data.
  const latest = invoices.reduce((max, i) => (i.date > max ? i.date : max), '');
  const end = latest || iso(Date.now());
  const from = iso(Date.parse(end + 'T00:00:00Z') - (DAYS - 1) * DAY_MS);
  const recent = invoices.filter((i) => i.date >= from);

  const measured = trucks
    .map((t) => {
      const fills = recent.filter((i) => i.truck_id === t.id);
      const gallons = fills.reduce((s, i) => s + i.gallons, 0);
      const overpaid = fills.reduce((s, i) => s + i.savings, 0);
      const fairGallons = fills
        .filter((i) => i.savings <= 0)
        .reduce((s, i) => s + i.gallons, 0);
      return {
        ...t,
        fills: fills.length,
        gallons,
        overpaid,
        perGallon: gallons ? overpaid / gallons : 0,
        fairShare: gallons ? fairGallons / gallons : 0,
      };
    })
    .filter((t) => t.gallons > 0);
  const withoutFills = trucks.length - measured.length;

  // Efficiency part: the truck paying the least over fair per gallon gets 100, the one paying the most gets 0.
  const perGallons = measured.map((t) => t.perGallon);
  const best = perGallons.length ? Math.min(...perGallons) : 0;
  const worst = perGallons.length ? Math.max(...perGallons) : 0;
  const rows: Row[] = measured
    .map((t) => {
      const price =
        worst === best ? 100 : (100 * (worst - t.perGallon)) / (worst - best);
      const fair = 100 * t.fairShare;
      return {
        ...t,
        score: Math.round(
          (PRICE_WEIGHT * price + FAIR_WEIGHT * fair) / TOTAL_WEIGHT,
        ),
      };
    })
    .sort((a, b) => b.score - a.score || a.perGallon - b.perGallon)
    .map((t, k) => ({ ...t, rank: k + 1 }));
  const leaders = rows.slice(0, TOP);

  return (
    <TexoPageShell
      title="Truck scores"
      description={`${day(from)} to ${day(end)} · a 0 to 100 fuel buying score for ${me.scopeLabel}`}
    >
      {error ? (
        <TexoErrorState title="Could not load truck scores" error={error} />
      ) : (
        <>
          <Alert color="yellow" title="Scored on fuel buying only">
            This app records fuel invoices, not deliveries or miles, so on-time
            deliveries, miles and miles per gallon cannot be part of the score
            yet. Efficiency here is how little a truck pays over the fair price
            per gallon (compared with the other trucks): it counts double, for{' '}
            {percent(PRICE_WEIGHT / TOTAL_WEIGHT)} of the score. The other{' '}
            {percent(FAIR_WEIGHT / TOTAL_WEIGHT)} is the share of its gallons
            bought at or under the fair price.
          </Alert>

          {!loading && leaders.length > 0 && (
            <TexoSection
              title={`Top ${TOP}`}
              description={`Highest scores in the last ${DAYS} days`}
              variant="plain"
            >
              <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
                {leaders.map((t) => (
                  <Card key={t.id} withBorder padding="lg">
                    <Group justify="space-between" wrap="nowrap">
                      <Stack gap="xs">
                        <Badge variant="filled" color="primary">
                          #{t.rank}
                        </Badge>
                        <Stack gap="2xs">
                          <Link
                            to="/trucks/:id"
                            params={{ id: t.id }}
                            fz="xl"
                            fw={700}
                          >
                            {t.name}
                          </Link>
                          <Text size="sm" c="dimmed">
                            {t.fleet}
                          </Text>
                        </Stack>
                        <Text size="sm">
                          {usd(t.perGallon)}/gal over fair ·{' '}
                          {percent(t.fairShare)} of gallons at fair price
                        </Text>
                      </Stack>
                      <RingProgress
                        size={96}
                        thickness={8}
                        roundCaps
                        sections={[
                          { value: t.score, color: scoreColor(t.score) },
                        ]}
                        label={
                          <Text ta="center" fw={700} fz="xl">
                            {t.score}
                          </Text>
                        }
                        aria-label={`${t.name}: score ${t.score} of 100`}
                      />
                    </Group>
                  </Card>
                ))}
              </SimpleGrid>
            </TexoSection>
          )}

          <TexoSection
            title="All trucks"
            description={
              withoutFills > 0
                ? `${withoutFills} trucks had no fills in this range and are not scored`
                : 'Every truck with a fill in this range'
            }
            variant="plain"
          >
            <TexoTableView
              rows={rows}
              columns={columns}
              noun="truck"
              caption="Truck scores"
              search={['name', 'fleet', 'dispatcher']}
              defaultSort={{ key: 'score', direction: 'desc' }}
              hideableColumns={false}
              pageSize={25}
              loading={loading}
              emptyTitle="No truck had a fill in this range"
              onRowClick={(r) => navigate(href('/trucks/:id', { id: r.id }))}
            />
          </TexoSection>
        </>
      )}
    </TexoPageShell>
  );
}

