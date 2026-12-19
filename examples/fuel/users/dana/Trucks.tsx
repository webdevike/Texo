import {
  BaseSparkline,
  TexoPageShell,
  TexoTableView,
  useTexoChartColors,
  TexoSpec,
} from '@texo/ui';
import type { TexoTableViewColumn } from '@texo/ui';
import {
  href,
  useMe,
  useNavigate,
  useRows,
  useSearchParam,
  useSum,
} from '@fuel/api';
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

const SPECS: Record<
  string,
  { spec: string; at: string; samples: [number, number][] }
> = {
  'sonnet-c': {
    spec: 'root = Add("Trucks", [scoreSection])\nscoreSection = Section("Fuel price score, top 5, last 30 days", [scoreTable, weightNote, scoreNote, missingNote], "0-100, higher means less overpaid per gallon. The 5 highest-scoring trucks.")\nscoreTable = Table(scored, [Column("Truck", "truck.name"), Column("Fleet", "truck.fleet"), Column("Score", "score", "integer"), Column("Overpaid per gallon", "per_gal", "currency"), Column("Total overpaid", "savings", "currency"), Column("Gallons", "gallons", "number"), Column("Fill-ups", "count", "integer")], "-score", 5)\nweightNote = Text("Double weight for efficiency has not been applied: the app has no miles or odometer data, so there is no efficiency figure to weight. The ranking is still based on fuel purchase price only.")\nscoreNote = Text("100 is the lowest overpayment per gallon and 0 is the highest, compared across all trucks with fill-ups in this period, including those outside the top 5.", "dimmed")\nmissingNote = Text("Also left out: on-time deliveries, because the app has no delivery records. Gallons are shown for reference and do not affect the score.", "dimmed")\nscored = Compute(joined, [Field("per_gal", "savings / gallons"), Field("score", "round(100 - norm(per_gal) * 100)")])\njoined = Join(byTruck, "trucks", "truck_id", "truck")\nbyTruck = Totals("invoices", "truck_id", null, 30)\n',
    at: 'bottom',
    samples: [
      [3.23, 12],
      [3.26, 24],
      [3.29, 36],
      [3.32, 51],
      [3.43, 65],
      [3.43, 85],
      [3.43, 102],
      [3.47, 116],
      [3.51, 131],
      [3.55, 148],
      [3.59, 162],
      [3.64, 185],
      [3.66, 202],
      [3.71, 219],
      [3.74, 233],
      [3.77, 251],
      [3.81, 269],
      [3.84, 286],
      [3.95, 302],
      [3.95, 317],
      [3.96, 336],
      [3.99, 357],
      [4.03, 374],
      [4.06, 393],
      [4.1, 411],
      [4.13, 430],
      [4.16, 441],
      [4.19, 458],
      [4.23, 470],
      [4.27, 487],
      [4.3, 507],
      [4.34, 517],
      [4.38, 537],
      [4.48, 552],
      [4.48, 565],
      [4.5, 583],
      [4.53, 606],
      [4.57, 624],
      [4.6, 642],
      [4.63, 657],
      [4.66, 675],
      [4.7, 693],
      [4.74, 711],
      [4.78, 734],
      [4.82, 748],
      [4.85, 765],
      [4.89, 777],
      [5, 790],
      [5, 807],
      [5, 828],
      [5.04, 845],
      [5.08, 871],
      [5.11, 887],
      [5.15, 923],
      [5.18, 940],
      [5.22, 950],
      [5.25, 969],
      [5.29, 988],
      [5.33, 1005],
      [5.36, 1037],
      [5.41, 1061],
      [5.44, 1093],
      [5.52, 1114],
      [5.52, 1128],
      [5.55, 1146],
      [5.6, 1164],
      [5.63, 1184],
      [5.66, 1207],
      [5.7, 1222],
      [5.73, 1235],
      [5.77, 1252],
      [5.8, 1266],
      [5.84, 1282],
      [5.88, 1297],
      [5.91, 1314],
      [5.95, 1332],
      [6.05, 1342],
    ],
  },
  'spec-c': {
    spec: 'root = Add("Trucks", [scoreSection], "top")\nscoreSection = Section("Truck score (last 30 days)", [scoreTable, leftOut], "0-100 per truck, based on how little each truck overpaid per gallon against a fair price. 100 is the best in your fleets.")\nscoreTable = Table(scored, scoreCols, "-score", null, Highlight(5, "score", "Top 5"))\nscoreCols = [Column("Truck", "truck.name"), Column("Fleet", "truck.fleet"), Column("Score", "score", "integer"), Column("Overpaid per gal", "overpaid_per_gal", "currency"), Column("Total overpaid", "savings", "currency"), Column("Gallons", "gallons", "number"), Column("Fills", "count", "integer")]\nleftOut = Text("Left out: the double weight on efficiency. The app has no odometer, mileage or delivery data, so fuel efficiency (mpg), on-time deliveries and miles cannot be scored. The score still uses fuel-price performance only, so there is nothing to weight it against and the scores are unchanged. The top 5 trucks are now marked instead of the top 3.", "dimmed")\nscored = Compute(withTruck, [Field("overpaid_per_gal", "gallons > 0 ? savings / gallons : 0"), Field("score", "round(100 * (1 - norm(overpaid_per_gal)))")])\nwithTruck = Join(perTruck, "trucks", "truck_id", "truck")\nperTruck = Totals("invoices", "truck_id", null, 30)\n',
    at: 'top',
    samples: [
      [4.18, 12],
      [4.22, 25],
      [4.28, 43],
      [4.34, 66],
      [4.39, 86],
      [4.45, 101],
      [4.52, 117],
      [4.56, 134],
      [4.66, 166],
      [4.67, 186],
      [4.73, 211],
      [4.78, 236],
      [4.84, 250],
      [4.89, 270],
      [4.95, 284],
      [5.01, 304],
      [5.06, 322],
      [5.18, 333],
      [5.18, 350],
      [5.23, 366],
      [5.28, 383],
      [5.34, 398],
      [5.4, 415],
      [5.45, 438],
      [5.51, 456],
      [5.56, 470],
      [5.61, 484],
      [5.7, 500],
      [5.71, 522],
      [5.77, 539],
      [5.83, 561],
      [5.89, 576],
      [5.95, 599],
      [6, 617],
      [6.06, 634],
      [6.12, 650],
      [6.23, 679],
      [6.23, 700],
      [6.28, 718],
      [6.34, 739],
      [6.39, 754],
      [6.45, 768],
      [6.51, 788],
      [6.56, 807],
      [6.61, 833],
      [6.67, 856],
      [6.76, 879],
      [6.78, 907],
      [6.84, 932],
      [6.89, 946],
      [6.94, 970],
      [7, 989],
      [7.05, 1002],
      [7.11, 1022],
      [7.17, 1040],
      [7.28, 1052],
      [7.28, 1067],
      [7.34, 1084],
      [7.4, 1100],
      [7.45, 1121],
      [7.51, 1133],
      [7.56, 1147],
      [7.62, 1162],
      [7.67, 1178],
      [7.8, 1193],
      [7.8, 1210],
      [7.84, 1225],
      [7.9, 1244],
      [7.95, 1262],
      [8.01, 1266],
    ],
  },
  'sonnet-a': {
    spec: 'root = Add("Trucks", [scoreSection])\nscoreSection = Section("Fuel price score, last 30 days", [scoreTable, scoreNote, missingNote], "0-100, higher means less overpaid per gallon. Top 3 highlighted.")\nscoreTable = Table(scored, [Column("Truck", "truck.name"), Column("Fleet", "truck.fleet"), Column("Score", "score", "integer"), Column("Overpaid per gallon", "per_gal", "currency"), Column("Total overpaid", "savings", "currency"), Column("Gallons", "gallons", "number"), Column("Fill-ups", "count", "integer")], "-score", 100, Highlight(3, "score", "Top 3"))\nscoreNote = Text("This is not the full blend you asked for. It scores only fuel purchase price: 100 is the lowest overpayment per gallon among the trucks listed, and 0 is the highest. Trucks with no fill-ups in this period are not listed.", "dimmed")\nmissingNote = Text("Left out: fuel efficiency (MPG), on-time deliveries and miles. The app\'s data has no miles, odometer or delivery records. Gallons are shown for reference and do not affect the score.", "dimmed")\nscored = Compute(joined, [Field("per_gal", "savings / gallons"), Field("score", "round(100 - norm(per_gal) * 100)")])\njoined = Join(byTruck, "trucks", "truck_id", "truck")\nbyTruck = Totals("invoices", "truck_id", null, 30)\n',
    at: 'bottom',
    samples: [
      [3.44, 12],
      [3.47, 24],
      [3.5, 39],
      [3.54, 59],
      [3.57, 77],
      [3.6, 93],
      [3.64, 109],
      [3.75, 126],
      [3.75, 143],
      [3.76, 170],
      [3.8, 184],
      [3.84, 199],
      [3.88, 218],
      [3.91, 234],
      [3.94, 250],
      [3.99, 267],
      [4.02, 282],
      [4.06, 299],
      [4.1, 322],
      [4.13, 340],
      [4.17, 357],
      [4.2, 374],
      [4.28, 395],
      [4.28, 415],
      [4.32, 437],
      [4.35, 448],
      [4.38, 461],
      [4.41, 479],
      [4.45, 487],
      [4.48, 505],
      [4.52, 519],
      [4.55, 531],
      [4.58, 541],
      [4.62, 555],
      [4.66, 565],
      [4.71, 584],
      [4.8, 610],
      [4.8, 628],
      [4.81, 644],
      [4.84, 659],
      [4.88, 677],
      [4.91, 693],
      [4.95, 717],
      [4.99, 729],
      [5.03, 747],
      [5.07, 763],
      [5.1, 794],
      [5.14, 805],
      [5.18, 821],
      [5.21, 838],
      [5.25, 851],
      [5.32, 865],
      [5.32, 885],
      [5.34, 907],
      [5.38, 930],
      [5.42, 953],
      [5.46, 983],
      [5.5, 1012],
      [5.54, 1024],
      [5.58, 1044],
      [5.61, 1062],
      [5.65, 1080],
      [5.69, 1102],
      [5.72, 1121],
      [5.76, 1133],
      [5.85, 1149],
      [5.85, 1164],
      [5.87, 1180],
      [5.9, 1196],
      [5.94, 1210],
      [5.98, 1230],
      [6.02, 1246],
      [6.05, 1247],
    ],
  },
  'spec-a': {
    spec: 'root = Add("Trucks", [scoreSection], "top")\nscoreSection = Section("Truck score (last 30 days)", [scoreTable, leftOut], "0-100 per truck, based on how little each truck overpaid per gallon against a fair price. 100 is the best in your fleets.")\nscoreTable = Table(scored, scoreCols, "-score", null, Highlight(3, "score", "Top 3"))\nscoreCols = [Column("Truck", "truck.name"), Column("Fleet", "truck.fleet"), Column("Score", "score", "integer"), Column("Overpaid per gal", "overpaid_per_gal", "currency"), Column("Total overpaid", "savings", "currency"), Column("Gallons", "gallons", "number"), Column("Fills", "count", "integer")]\nleftOut = Text("Left out: fuel efficiency (mpg), on-time deliveries and miles. The app has no odometer, mileage or delivery data, so the score uses fuel-price performance only, not the blend you asked for.", "dimmed")\nscored = Compute(withTruck, [Field("overpaid_per_gal", "gallons > 0 ? savings / gallons : 0"), Field("score", "round(100 * (1 - norm(overpaid_per_gal)))")])\nwithTruck = Join(perTruck, "trucks", "truck_id", "truck")\nperTruck = Totals("invoices", "truck_id", null, 30)\n',
    at: 'top',
    samples: [
      [7.86, 12],
      [7.86, 20],
      [7.88, 34],
      [7.94, 46],
      [7.99, 58],
      [8.05, 79],
      [8.11, 93],
      [8.16, 103],
      [8.22, 115],
      [8.28, 126],
      [8.37, 143],
      [8.39, 168],
      [8.45, 183],
      [8.5, 200],
      [8.56, 214],
      [8.61, 229],
      [8.67, 242],
      [8.72, 250],
      [8.77, 263],
      [8.9, 274],
      [8.9, 282],
      [8.94, 297],
      [8.99, 308],
      [9.05, 318],
      [9.13, 327],
      [9.18, 337],
      [9.23, 352],
      [9.27, 367],
      [9.32, 383],
      [9.42, 397],
      [9.43, 406],
      [9.48, 429],
      [9.53, 443],
      [9.59, 464],
      [9.66, 480],
      [9.72, 496],
      [9.79, 517],
      [9.84, 533],
      [9.95, 552],
      [9.95, 568],
      [10, 583],
      [10.05, 601],
      [10.11, 619],
      [10.16, 634],
      [10.21, 646],
      [10.26, 663],
      [10.33, 678],
      [10.39, 701],
      [10.47, 726],
      [10.5, 741],
      [10.57, 759],
      [10.61, 779],
      [10.66, 800],
      [10.71, 820],
      [10.77, 837],
      [10.82, 847],
      [10.87, 861],
      [11, 874],
      [11, 889],
      [11.05, 900],
      [11.12, 914],
      [11.18, 929],
      [11.23, 942],
      [11.28, 968],
      [11.34, 980],
      [11.39, 994],
      [11.52, 1009],
      [11.52, 1025],
      [11.56, 1039],
      [11.62, 1055],
      [11.67, 1071],
      [11.73, 1090],
      [11.78, 1109],
      [11.84, 1114],
    ],
  },
};
const specData = { useRows, useSum } as never;

export default function Trucks() {
  const pick = SPECS[useSearchParam('spec') ?? ''];
  const at = useSearchParam('at');
  const cut =
    pick && at !== null
      ? (pick.samples.filter(([t]) => t <= Number(at)).at(-1)?.[1] ?? 0)
      : null;
  const shown = pick && (cut === null ? pick.spec : pick.spec.slice(0, cut));
  const spec = shown ? (
    <TexoSpec
      spec={shown}
      streaming={cut !== null && cut < pick.spec.length}
      data={specData}
    />
  ) : null;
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
      {pick?.at === 'top' && spec}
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
      {pick?.at === 'bottom' && spec}
    </TexoPageShell>
  );
}
