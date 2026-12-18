import { IconGasStation } from '@tabler/icons-react';
import {
  BaseAreaChart,
  BaseBarChart,
  BaseBarsList,
  BaseBubbleChart,
  BaseBulletChart,
  BaseCandlestickChart,
  BaseCompositeChart,
  BaseDonutChart,
  BaseFunnelChart,
  BaseGaugeChart,
  BaseGroup,
  BaseHeatmap,
  BaseLineChart,
  BaseMatrixChart,
  BasePieChart,
  BaseRadarChart,
  BaseRadialBarChart,
  BaseSankeyChart,
  BaseScatterChart,
  BaseSparkline,
  BaseStack,
  BaseSunburstChart,
  BaseText,
  BaseTreemap,
  BaseWaffleChart,
  formatTexoValue,
  useTexoChartColors,
} from '@texo/ui';

import { defineDocs } from './define';

const paidVsFair = [
  { month: 'Jul', paid: 15820, fair: 14110 },
  { month: 'Aug', paid: 16430, fair: 14620 },
  { month: 'Sep', paid: 15210, fair: 14050 },
  { month: 'Oct', paid: 17040, fair: 15380 },
  { month: 'Nov', paid: 16180, fair: 15020 },
  { month: 'Dec', paid: 15560, fair: 14870 },
];

const dieselPrices = [
  { week: 'Nov 3', retail: 3.89, wholesale: 3.21 },
  { week: 'Nov 10', retail: 3.94, wholesale: 3.18 },
  { week: 'Nov 17', retail: 3.97, wholesale: 3.26 },
  { week: 'Nov 24', retail: 3.91, wholesale: 3.12 },
  { week: 'Dec 1', retail: 3.86, wholesale: 3.08 },
  { week: 'Dec 8', retail: 3.88, wholesale: 3.15 },
];

const spendByDepot = [
  { month: 'Sep', north: 6120, south: 4980, harbor: 3950 },
  { month: 'Oct', north: 6840, south: 5210, harbor: 4330 },
  { month: 'Nov', north: 6390, south: 5060, harbor: 4120 },
  { month: 'Dec', north: 6010, south: 5320, harbor: 3870 },
];

const supplierSpend = [
  { name: 'QuickFill', value: 38240 },
  { name: 'PetroPoint', value: 29910 },
  { name: 'RoadStar Fuel', value: 24480 },
  { name: 'Harbor Energy', value: 18760 },
];

const fillUpsByHour = [
  { hour: '5am', row: 1, fillUps: 12 },
  { hour: '7am', row: 1, fillUps: 41 },
  { hour: '9am', row: 1, fillUps: 28 },
  { hour: '11am', row: 1, fillUps: 17 },
  { hour: '1pm', row: 1, fillUps: 23 },
  { hour: '3pm', row: 1, fillUps: 36 },
  { hour: '5pm', row: 1, fillUps: 19 },
  { hour: '7pm', row: 1, fillUps: 6 },
];

const wholesaleWeeks = [
  { week: 'Nov 3', open: 3.18, high: 3.29, low: 3.14, close: 3.21 },
  { week: 'Nov 10', open: 3.21, high: 3.24, low: 3.11, close: 3.18 },
  { week: 'Nov 17', open: 3.18, high: 3.33, low: 3.17, close: 3.26 },
  { week: 'Nov 24', open: 3.26, high: 3.27, low: 3.08, close: 3.12 },
  { week: 'Dec 1', open: 3.12, high: 3.15, low: 3.02, close: 3.08 },
  { week: 'Dec 8', open: 3.08, high: 3.19, low: 3.06, close: 3.15 },
];

const gallonsAndOverpaid = [
  { month: 'Jul', gallons: 8120, overpaid: 1710 },
  { month: 'Aug', gallons: 8440, overpaid: 1810 },
  { month: 'Sep', gallons: 7960, overpaid: 1160 },
  { month: 'Oct', gallons: 8730, overpaid: 1660 },
  { month: 'Nov', gallons: 8310, overpaid: 1160 },
  { month: 'Dec', gallons: 8050, overpaid: 690 },
];

const fleetStatus = [
  { name: 'On route', value: 9, color: 'teal.6' },
  { name: 'In the shop', value: 2, color: 'orange.6' },
  { name: 'Idle', value: 1, color: 'gray.5' },
];

const orderPipeline = [
  { name: 'Quoted', value: 120 },
  { name: 'Approved', value: 84 },
  { name: 'Dispatched', value: 71 },
  { name: 'Delivered', value: 66 },
  { name: 'Paid', value: 58 },
];

const fillUpsByDay: Record<string, number> = Object.fromEntries(
  Array.from({ length: 91 }, (_, i) => {
    const day = new Date(Date.UTC(2026, 8, 18 + i));
    const weekend = day.getUTCDay() === 0 || day.getUTCDay() === 6;
    return [day.toISOString().slice(0, 10), weekend ? i % 2 : 3 + ((i * 7) % 6)];
  }),
);

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const trucks = ['T-01', 'T-03', 'T-05', 'T-07', 'T-09'];
const overpaidByTruckDay = trucks.flatMap((truck, t) =>
  weekdays.map((day, d) => ({ x: day, y: truck, value: ((t + 2) * (d + 3) * 7) % 60 })),
);

const spendMix = [
  { name: 'Diesel', value: 92400 },
  { name: 'Repairs', value: 18300 },
  { name: 'Tires', value: 9700 },
  { name: 'Tolls', value: 5200 },
];

const supplierScores = [
  { metric: 'Price', quickFill: 62, petroPoint: 84 },
  { metric: 'Reliability', quickFill: 91, petroPoint: 73 },
  { metric: 'Coverage', quickFill: 88, petroPoint: 65 },
  { metric: 'Payment terms', quickFill: 70, petroPoint: 80 },
  { metric: 'Invoice accuracy', quickFill: 58, petroPoint: 92 },
];

const truckUtilization = [
  { name: 'T-01', utilization: 92 },
  { name: 'T-03', utilization: 81 },
  { name: 'T-05', utilization: 67 },
  { name: 'T-07', utilization: 44 },
];

const fuelFlow = {
  nodes: [{ name: 'North depot' }, { name: 'South depot' }, { name: 'QuickFill' }, { name: 'PetroPoint' }, { name: 'Harbor Energy' }],
  links: [
    { source: 0, target: 2, value: 21400 },
    { source: 0, target: 3, value: 9800 },
    { source: 1, target: 2, value: 6300 },
    { source: 1, target: 3, value: 11200 },
    { source: 1, target: 4, value: 8700 },
  ],
};

const mpgByTruck = {
  north: [
    { load: 8, mpg: 7.9 },
    { load: 12, mpg: 7.1 },
    { load: 15, mpg: 6.6 },
    { load: 19, mpg: 6.0 },
  ],
  south: [
    { load: 9, mpg: 7.4 },
    { load: 13, mpg: 6.5 },
    { load: 17, mpg: 6.2 },
    { load: 21, mpg: 5.4 },
  ],
};

const weeklyCostPerMile = [0.61, 0.63, 0.6, 0.66, 0.68, 0.65, 0.71, 0.73];

const spendTree = [
  {
    name: 'North depot',
    children: [
      { name: 'Diesel', value: 51200 },
      { name: 'Repairs', value: 9800 },
      { name: 'Tires', value: 4100 },
    ],
  },
  {
    name: 'South depot',
    children: [
      { name: 'Diesel', value: 41200 },
      { name: 'Repairs', value: 8500 },
      { name: 'Tires', value: 5600 },
    ],
  },
];

const supplierShare = [
  { name: 'QuickFill', value: 38240 },
  { name: 'PetroPoint', value: 29910 },
  { name: 'RoadStar Fuel', value: 24480 },
  { name: 'Harbor Energy', value: 18760 },
  { name: 'Other', value: 6120 },
];

export default defineDocs([
  {
    name: 'BaseAreaChart',
    category: 'Charts',
    summary: 'A filled line chart for one to three amounts over time, such as what was paid versus what a fair price would have been.',
    do: [
      'Put it in a `TexoSection` whose title says what is measured and whose description gives the unit.',
      'Take series colors from `useTexoChartColors()` and format money with `formatTexoValue` in `valueFormatter`.',
      'Use `withLegend` once there is more than one series.',
    ],
    dont: ['Do not stack series (`type="stacked"`) that are not parts of one total; paid and fair price overlap, they do not add up.'],
    layout: 'block',
    examples: {
      'Paid vs fair price': () => {
        const colors = useTexoChartColors();
        return (
          <BaseAreaChart
            h={240}
            data={paidVsFair}
            dataKey="month"
            curveType="monotone"
            withLegend
            series={[
              { name: 'paid', label: 'Paid', color: colors[0] },
              { name: 'fair', label: 'Fair price', color: colors[1] },
            ]}
            valueFormatter={(v) => formatTexoValue(v, 'currency', { digits: 0 })}
          />
        );
      },
    },
  },
  {
    name: 'BaseLineChart',
    category: 'Charts',
    summary: 'Lines for prices or rates over time where the trend and the gap between series matter more than the area under them.',
    do: [
      'Narrow the y axis with `yAxisProps={{ domain: [min, max] }}` for prices so small moves are visible.',
      'Format per-unit money with two digits: `formatTexoValue(v, "currency")`.',
    ],
    dont: ['Do not draw more than four lines; split the rest into another chart or a table.'],
    layout: 'block',
    examples: {
      'Diesel price': () => {
        const colors = useTexoChartColors();
        return (
          <BaseLineChart
            h={240}
            data={dieselPrices}
            dataKey="week"
            withLegend
            yAxisProps={{ domain: [2.9, 4.1] }}
            series={[
              { name: 'retail', label: 'Retail per gallon', color: colors[0] },
              { name: 'wholesale', label: 'Wholesale per gallon', color: colors[1] },
            ]}
            valueFormatter={(v) => formatTexoValue(v, 'currency')}
          />
        );
      },
    },
  },
  {
    name: 'BaseBarChart',
    category: 'Charts',
    summary: 'Bars for comparing amounts across categories or periods; stack them when the series are parts of one total.',
    do: [
      'Use `type="stacked"` when the series add up (spend per depot makes up total spend).',
      'Use `orientation="vertical"` for long category names like supplier names.',
      'Sort categories by value unless they are periods.',
    ],
    dont: ['Do not use a bar chart for a single number; use `TexoStat` or `TexoKpiRow`.'],
    layout: 'block',
    examples: {
      'Spend by depot': () => {
        const colors = useTexoChartColors();
        return (
          <BaseBarChart
            h={240}
            data={spendByDepot}
            dataKey="month"
            type="stacked"
            withLegend
            series={[
              { name: 'north', label: 'North depot', color: colors[0] },
              { name: 'south', label: 'South depot', color: colors[1] },
              { name: 'harbor', label: 'Harbor depot', color: colors[2] },
            ]}
            valueFormatter={(v) => formatTexoValue(v, 'currency', { digits: 0 })}
          />
        );
      },
    },
  },
  {
    name: 'BaseBarsList',
    category: 'Charts',
    summary: 'A ranked list of names with proportional bars and values, for "top suppliers" or "top customers" blocks that need no axes.',
    do: [
      'Sort `data` from largest to smallest and keep it to about eight rows.',
      'Set `barsLabel` and `valueLabel` so the columns are self-explanatory.',
    ],
    dont: ['Do not give every bar its own color; one theme color keeps the ranking readable.'],
    layout: 'block',
    examples: {
      'Top suppliers': () => (
        <BaseBarsList
          data={supplierSpend}
          barGap="xs"
          barsLabel="Supplier"
          valueLabel="Spend, last 90 days"
          valueFormatter={(v) => formatTexoValue(v, 'currency', { digits: 0 })}
        />
      ),
    },
  },
  {
    name: 'BaseBubbleChart',
    category: 'Charts',
    summary: 'One row of bubbles sized by a value, for showing when activity happens across hours or days.',
    do: [
      'Use a constant `y` key (every row `1`) and size bubbles by `z`; give `range` the smallest and largest bubble area.',
      'Set `label` to say what the bubble size means.',
    ],
    layout: 'block',
    examples: {
      'Fill-ups by hour': () => (
        <BaseBubbleChart
          h={60}
          data={fillUpsByHour}
          dataKey={{ x: 'hour', y: 'row', z: 'fillUps' }}
          range={[16, 225]}
          label="Fill-ups"
          color="primary.6"
        />
      ),
    },
  },
  {
    name: 'BaseBulletChart',
    category: 'Charts',
    summary: 'A compact bar against a target and qualitative bands, for "spend vs budget" or "deliveries vs goal" in tight space.',
    do: [
      'Give `ranges` increasing upper bounds in quiet shades of one color, and set `barColor` to the theme primary.',
      'Put the budget or goal in `target` and the period in `label`.',
      'Range bounds are printed above the track: use a compact `valueFormatter` and `pr="lg"` so the last one is not cut off.',
    ],
    dont: ['Do not use red and green bands; the bar and target carry the message.'],
    layout: 'block',
    examples: {
      'Fuel budget': () => (
        <BaseBulletChart
          label="December fuel spend"
          value={15560}
          target={17000}
          ranges={[
            { value: 12000, color: 'gray.3' },
            { value: 17000, color: 'gray.2' },
            { value: 20000, color: 'gray.1' },
          ]}
          barColor="primary.6"
          withTooltip
          pr="lg"
          valueFormatter={(v) => formatTexoValue(v, 'currency', { compact: true })}
        />
      ),
    },
  },
  {
    name: 'BaseCandlestickChart',
    category: 'Charts',
    summary: 'Open, high, low and close per period, for market prices such as weekly wholesale diesel.',
    do: [
      'Map your field names with `dataKeys` when they are not `open`, `high`, `low`, `close`.',
      'Keep the default teal up and red down colors; they read as good and bad news.',
    ],
    dont: ['Do not use it for amounts that have no open and close (spend, counts); use a bar or line chart.'],
    layout: 'block',
    examples: {
      'Wholesale diesel': () => (
        <BaseCandlestickChart
          h={240}
          data={wholesaleWeeks}
          dataKey="week"
          yAxisProps={{ domain: [3, 3.4] }}
          valueFormatter={(v) => formatTexoValue(v, 'currency')}
        />
      ),
    },
  },
  {
    name: 'BaseCompositeChart',
    category: 'Charts',
    summary: 'Bars and lines on one time axis, for a volume and a related amount that should be read together.',
    do: [
      'Give each series a `type` (`bar`, `line` or `area`); the volume is the bar, the rate or amount the line.',
      'Put a series with a different unit on a right axis: `withRightYAxis` and `yAxisId: "right"`.',
    ],
    dont: ['Do not mix more than three series.'],
    layout: 'block',
    examples: {
      'Gallons and overpaid': () => {
        const colors = useTexoChartColors();
        return (
          <BaseCompositeChart
            h={240}
            data={gallonsAndOverpaid}
            dataKey="month"
            withLegend
            withRightYAxis
            series={[
              { name: 'gallons', label: 'Gallons', type: 'bar', color: colors[0] },
              { name: 'overpaid', label: 'Overpaid (USD)', type: 'line', color: colors[1], yAxisId: 'right' },
            ]}
            valueFormatter={(v) => formatTexoValue(v, 'integer')}
          />
        );
      },
    },
  },
  {
    name: 'BaseDonutChart',
    category: 'Charts',
    summary: 'Parts of a small whole (three to five slices) with the total in the middle, such as how many trucks are on route.',
    do: [
      'Put the total in `chartLabel` and turn on `withLegend` or a list beside it so slices have names.',
      'Use status colors (teal good, orange attention, gray neutral) for statuses, theme colors from `useTexoChartColors()` otherwise.',
    ],
    dont: ['Do not use it for more than five slices or for values that do not add up to a whole.'],
    layout: 'block',
    examples: {
      'Fleet status': () => (
        <BaseGroup gap="xl">
          <BaseDonutChart data={fleetStatus} chartLabel="12 trucks" size={160} thickness={22} />
          <BaseStack gap="xs">
            {fleetStatus.map((s) => (
              <BaseGroup key={s.name} gap="xs">
                <BaseText size="sm" fw={600} w={24} ta="right">{s.value}</BaseText>
                <BaseText size="sm" c="dimmed">{s.name}</BaseText>
              </BaseGroup>
            ))}
          </BaseStack>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseFunnelChart',
    category: 'Charts',
    summary: 'Stages that narrow, such as quotes that become paid orders, sized by how many records reach each stage.',
    do: [
      'Order stages top to bottom as they happen and color them in one hue from dark to light.',
      'List stage names, counts and conversion beside it; outside `withLabels` get cut off in narrow cells.',
    ],
    dont: ['Do not use it when later stages can be bigger than earlier ones; use a bar chart.'],
    layout: 'block',
    examples: {
      'Order pipeline': () => {
        const shades = ['primary.8', 'primary.7', 'primary.6', 'primary.5', 'primary.4'];
        return (
          <BaseGroup gap="xl">
            <BaseFunnelChart data={orderPipeline.map((stage, i) => ({ ...stage, color: shades[i] }))} size={180} />
            <BaseStack gap="xs">
              {orderPipeline.map((stage) => (
                <BaseGroup key={stage.name} gap="xs">
                  <BaseText size="sm" fw={600} w={32} ta="right">{stage.value}</BaseText>
                  <BaseText size="sm">{stage.name}</BaseText>
                  <BaseText size="sm" c="dimmed">{formatTexoValue(stage.value / orderPipeline[0].value, 'percent', { digits: 0 })}</BaseText>
                </BaseGroup>
              ))}
            </BaseStack>
          </BaseGroup>
        );
      },
    },
  },
  {
    name: 'BaseGaugeChart',
    category: 'Charts',
    summary: 'One ratio on a half-ring dial against a goal, for a share or score with a clear target.',
    do: [
      'Show the goal with `target` and the value in `label`.',
      'Use it once per page at most; put other ratios in `TexoKpiRow`.',
    ],
    layout: 'block',
    examples: {
      'Fair-price share': () => (
        <BaseStack gap="2xs" align="center">
          <BaseGaugeChart
            value={64}
            target={75}
            size={200}
            filledColor="primary.6"
            roundCaps
            valueFormatter={(v) => `${v}%`}
          />
          <BaseText size="sm" c="dimmed">Fill-ups at a fair price, goal 75%</BaseText>
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseHeatmap',
    category: 'Charts',
    summary: 'A calendar grid of daily counts, for spotting busy days and gaps in activity over weeks or months.',
    do: [
      'Key `data` by `YYYY-MM-DD` and set `startDate` and `endDate` to the period shown.',
      'Turn on `withMonthLabels`, `withWeekdayLabels` and a tooltip that names the date and count.',
      'Pass `colors` as CSS values (`var(--mantine-primary-color-2)` up to `-8`); unlike other charts it does not resolve `primary.6` names.',
    ],
    layout: 'block',
    examples: {
      'Fill-ups per day': () => (
        <BaseHeatmap
          data={fillUpsByDay}
          startDate="2026-09-18"
          endDate="2026-12-17"
          withMonthLabels
          withWeekdayLabels
          rectSize={14}
          colors={['var(--mantine-primary-color-2)', 'var(--mantine-primary-color-4)', 'var(--mantine-primary-color-6)', 'var(--mantine-primary-color-8)']}
          withTooltip
          getTooltipLabel={({ date, value }) => `${formatTexoValue(date, 'date')}: ${value ?? 0} fill-ups`}
        />
      ),
    },
  },
  {
    name: 'BaseMatrixChart',
    category: 'Charts',
    summary: 'A grid of two categories (trucks by weekday) colored by a value, for finding where a problem concentrates.',
    do: [
      'Set `xLabels` and `yLabels` and turn on `withXLabels`, `withYLabels` and `withLegend`.',
      'Use a tooltip that names both categories and the formatted value.',
    ],
    layout: 'block',
    examples: {
      'Overpaid by truck and day': () => (
        <BaseMatrixChart
          data={overpaidByTruckDay}
          xLabels={weekdays}
          yLabels={trucks}
          withXLabels
          withYLabels
          xLabelsRotation={0}
          xLabelsHeight={24}
          cellSize={32}
          withLegend
          colors={['primary.1', 'primary.3', 'primary.5', 'primary.7']}
          withTooltip
          getTooltipLabel={(cell) => `${cell.y} on ${cell.x}: ${formatTexoValue(cell.value, 'currency', { digits: 0 })} overpaid`}
        />
      ),
    },
  },
  {
    name: 'BasePieChart',
    category: 'Charts',
    summary: 'Shares of a whole as pie slices with percentage labels, for a spend mix with three to five parts.',
    do: [
      'Use `withLabels labelsType="percent"` and a legend or list so slices have names.',
      'Color slices with `useTexoChartColors()` in order of size.',
    ],
    dont: ['Do not use pies to compare periods; use a stacked bar chart.'],
    layout: 'block',
    examples: {
      'Spend mix': () => {
        const colors = useTexoChartColors();
        return (
          <BasePieChart
            data={spendMix.map((slice, i) => ({ ...slice, color: colors[i] }))}
            size={180}
            withLabels
            labelsType="percent"
            withLegend
            valueFormatter={(v) => formatTexoValue(v, 'currency', { digits: 0 })}
          />
        );
      },
    },
  },
  {
    name: 'BaseRadarChart',
    category: 'Charts',
    summary: 'Scores on five to eight criteria as a polygon, for comparing two suppliers or vendors side by side.',
    do: [
      'Score every criterion on the same 0 to 100 scale.',
      'Compare at most three series, with `opacity` around 0.2 and `withLegend`.',
    ],
    layout: 'block',
    examples: {
      'Supplier scorecard': () => {
        const colors = useTexoChartColors();
        return (
          <BaseRadarChart
            h={280}
            data={supplierScores}
            dataKey="metric"
            withLegend
            series={[
              { name: 'quickFill', label: 'QuickFill', color: colors[0], opacity: 0.2 },
              { name: 'petroPoint', label: 'PetroPoint', color: colors[1], opacity: 0.2 },
            ]}
          />
        );
      },
    },
  },
  {
    name: 'BaseRadialBarChart',
    category: 'Charts',
    summary: 'Concentric rings showing a percentage per item, for a handful of utilization or completion rates.',
    do: [
      'Give each row a `color` and keep values on a 0 to 100 scale.',
      'Turn on `withLegend` so rings have names.',
    ],
    dont: ['Do not show more than five rings; use `BaseBarsList` for longer lists.'],
    layout: 'block',
    examples: {
      'Truck utilization': () => {
        const colors = useTexoChartColors();
        return (
          <BaseRadialBarChart
            h={240}
            data={truckUtilization.map((row, i) => ({ ...row, color: colors[i] }))}
            dataKey="utilization"
            withLegend
          />
        );
      },
    },
  },
  {
    name: 'BaseSankeyChart',
    category: 'Charts',
    summary: 'Flows from sources to destinations with widths by amount, for showing where money goes (depots to suppliers).',
    do: [
      'Reference nodes by index in `links` and keep it to two or three columns.',
      'Pass `colors={useTexoChartColors()}` and a money `valueFormatter`.',
    ],
    layout: 'block',
    examples: {
      'Spend by depot and supplier': () => {
        const colors = useTexoChartColors();
        return (
          <BaseSankeyChart
            data={fuelFlow}
            height={240}
            colors={[...colors]}
            valueFormatter={(v) => formatTexoValue(v, 'currency', { digits: 0 })}
          />
        );
      },
    },
  },
  {
    name: 'BaseScatterChart',
    category: 'Charts',
    summary: 'Points on two numeric axes, for checking whether two measures move together (load versus fuel economy).',
    do: [
      'Name both axes with `labels` and `unit`.',
      'Use one series per group (depot, vehicle type), each with a theme color.',
    ],
    layout: 'block',
    examples: {
      'Load vs fuel economy': () => {
        const colors = useTexoChartColors();
        return (
          <BaseScatterChart
            h={240}
            data={[
              { name: 'North depot', color: colors[0], data: mpgByTruck.north },
              { name: 'South depot', color: colors[1], data: mpgByTruck.south },
            ]}
            dataKey={{ x: 'load', y: 'mpg' }}
            labels={{ x: 'Load', y: 'Fuel economy' }}
            unit={{ x: ' t', y: ' mpg' }}
            withLegend
          />
        );
      },
    },
  },
  {
    name: 'BaseSparkline',
    category: 'Charts',
    summary: 'A tiny axis-free trend line beside a number, to show direction at a glance in a row or stat.',
    do: [
      'Give it a fixed `w` and `h` and put the current value next to it.',
      'For costs use `trendColors={{ positive: "red", negative: "teal" }}` so a rise reads as bad news.',
    ],
    dont: ['Do not use it where the reader needs exact values; use a line chart with axes.'],
    layout: 'block',
    examples: {
      'Cost per mile': () => (
        <BaseGroup gap="md">
          <IconGasStation size={18} />
          <BaseStack gap="2xs">
            <BaseText size="sm" c="dimmed">Fuel cost per mile, last 8 weeks</BaseText>
            <BaseText fw={600}>{formatTexoValue(0.73, 'currency')}</BaseText>
          </BaseStack>
          <BaseSparkline
            w={160}
            h={48}
            data={weeklyCostPerMile}
            curveType="monotone"
            trendColors={{ positive: 'red.6', negative: 'teal.6' }}
          />
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseSunburstChart',
    category: 'Charts',
    summary: 'Nested rings for a two-level breakdown of a total, such as spend by depot and then by category.',
    do: [
      'Color the top level with `useTexoChartColors()`; children inherit unless given their own color.',
      'Keep it to two levels and format values with `valueFormatter`.',
    ],
    layout: 'block',
    examples: {
      'Spend by depot': () => {
        const colors = useTexoChartColors();
        return (
          <BaseSunburstChart
            data={spendTree.map((depot, i) => ({ ...depot, color: colors[i] }))}
            size={240}
            valueFormatter={(v) => formatTexoValue(v, 'currency', { digits: 0 })}
          />
        );
      },
    },
  },
  {
    name: 'BaseTreemap',
    category: 'Charts',
    summary: 'Rectangles sized by value, for showing which few items make up most of a total.',
    do: [
      'Use `autoContrast` so labels stay readable on every fill.',
      'Group small items into "Other" so labels fit.',
    ],
    layout: 'block',
    examples: {
      'Spend by supplier': () => {
        const colors = useTexoChartColors();
        return (
          <BaseTreemap
            data={supplierShare.map((s, i) => ({ ...s, color: colors[i] }))}
            height={240}
            autoContrast
            valueFormatter={(v) => formatTexoValue(v, 'currency', { digits: 0 })}
          />
        );
      },
    },
  },
  {
    name: 'BaseWaffleChart',
    category: 'Charts',
    summary: 'A 10 by 10 grid of cells where each cell is one percent, for making a share feel concrete.',
    do: [
      'Make values add up to 100 (or set `total`) and keep two or three segments.',
      'Keep the legend on so segments have names.',
    ],
    layout: 'block',
    examples: {
      'Fill-up pricing': () => (
        <BaseWaffleChart
          data={[
            { name: 'Fair price', value: 64, color: 'teal.6' },
            { name: 'Overpaid', value: 36, color: 'red.6' },
          ]}
          size={200}
          cellRadius={2}
        />
      ),
    },
  },
]);
