import {
  BaseSparkline,
  TexoPageShell,
  TexoSpecSlot,
  TexoTableView,
  useTexoChartColors,
} from '@texo/ui';
import type { TexoTableViewColumn } from '@texo/ui';
import { href, useMe, useNavigate, useRows, useSearchParam } from '@fuel/api';
import type { Truck } from '@fuel/api';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const WEEKS = 12;
type Row = Truck & {
  fills: number;
  gallons: number;
  overpaid: number;
  perGallon: number;
  trend: number[];
};

export default function Trucks() {
  const me = useMe();
  const navigate = useNavigate();
  const colors = useTexoChartColors();
  // `?q=` from the ⌘K palette's "See all": only the trucks its search matches.
  const q = useSearchParam('q') ?? undefined;
  const {
    data: trucks = [],
    loading,
    error,
  } = useRows('trucks', { mine: true, q });
  const { data: invoices = [] } = useRows('invoices', { mine: true });

  // Overpaid per gallon, week by week, for the last 12 weeks of data.
  const latest = invoices.reduce((max, i) => (i.date > max ? i.date : max), '');
  const end = latest ? Date.parse(latest + 'T00:00:00Z') : 0;
  const week = (date: string) =>
    Math.floor((end - Date.parse(date + 'T00:00:00Z')) / WEEK_MS);
  const rows: Row[] = trucks.map((t) => {
    const fills = invoices.filter((i) => i.truck_id === t.id);
    const gallons = fills.reduce((s, i) => s + i.gallons, 0);
    const overpaid = fills.reduce((s, i) => s + i.savings, 0);
    const trend = Array.from({ length: WEEKS }, (_, k) => {
      const inWeek = fills.filter((i) => week(i.date) === WEEKS - 1 - k);
      const g = inWeek.reduce((s, i) => s + i.gallons, 0);
      return g ? inWeek.reduce((s, i) => s + i.savings, 0) / g : 0;
    });
    return {
      ...t,
      fills: fills.length,
      gallons,
      overpaid,
      perGallon: gallons ? overpaid / gallons : 0,
      trend,
    };
  });
  const options = (pick: (r: Row) => string | null) =>
    [...new Set(rows.map(pick).filter((v): v is string => !!v))].sort();

  const columns: TexoTableViewColumn<Row>[] = [
    { key: 'name', label: 'Truck', width: '6rem' },
    { key: 'fleet', label: 'Fleet' },
    { key: 'fuel_type', label: 'Fuel' },
    { key: 'dispatcher', label: 'Dispatcher' },
    { key: 'tank_gal', label: 'Tank (gal)', format: 'integer' },
    { key: 'fills', label: 'Fills', format: 'integer' },
    { key: 'gallons', label: 'Gallons', format: 'integer' },
    {
      key: 'perGallon',
      label: 'Over fair/gal',
      format: 'currency',
      formatOptions: { digits: 2 },
    },
    {
      key: 'overpaid',
      label: 'Overpaid',
      format: 'currency',
      formatOptions: { digits: 0 },
    },
    {
      key: 'trend',
      label: '12 weeks',
      sortable: false,
      width: '8rem',
      render: (r) => (
        <BaseSparkline
          w={96}
          h={24}
          data={r.trend}
          color={colors[0]}
          curveType="linear"
          fillOpacity={0.1}
          strokeWidth={1.5}
          aria-label={`${r.name}: overpaid per gallon, last ${WEEKS} weeks`}
        />
      ),
    },
  ];

  return (
    <TexoPageShell
      title="Trucks"
      description={`${trucks.length} trucks${q ? ` matching '${q}'` : ''}: ${me.scopeLabel}. Totals cover the last 90 days.`}
    >
      <TexoSpecSlot name="top" />
      <TexoTableView
        rows={rows}
        columns={columns}
        noun="truck"
        caption="Trucks"
        search={['name', 'fleet', 'dispatcher']}
        filters={[
          {
            name: 'fleet',
            kind: 'enum',
            label: 'Fleet',
            options: options((r) => r.fleet),
          },
          {
            name: 'fuel_type',
            kind: 'enum',
            label: 'Fuel',
            options: options((r) => r.fuel_type),
          },
          {
            name: 'dispatcher',
            kind: 'enum',
            label: 'Dispatcher',
            options: options((r) => r.dispatcher),
          },
        ]}
        defaultSort={{ key: 'overpaid', direction: 'desc' }}
        defaultHiddenColumns={['tank_gal']}
        pageSize={25}
        loading={loading && trucks.length === 0}
        error={error}
        emptyTitle="No trucks match"
        onRowClick={(r) => navigate(href('/trucks/:id', { id: r.id }))}
      />
      <TexoSpecSlot name="bottom" />
    </TexoPageShell>
  );
}
