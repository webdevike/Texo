import {
  IconCheck,
  IconDownload,
  IconMail,
  IconPackage,
  IconPlus,
  IconUsers,
} from '@tabler/icons-react';
import {
  BaseAnchor,
  BaseBadge,
  BaseBarChart,
  BaseButton,
  BaseSegmentedControl,
  BaseText,
  TexoActivity,
  TexoAsync,
  TexoDateRangePicker,
  TexoEmptyState,
  TexoErrorState,
  TexoFilterBar,
  TexoItemList,
  TexoKpiRow,
  TexoListDetail,
  TexoLoadingState,
  TexoPageShell,
  TexoRecordDetail,
  TexoSection,
  TexoStat,
  TexoTableView,
  formatTexoValue,
  useBaseSetState,
  useTexoChartColors,
  type TexoDateRange,
  type TexoFilter,
} from '@texo/ui';

import { defineDocs } from './define';

const invoices = [
  {
    id: 1,
    date: '2026-12-14',
    region: 'West',
    supplier: 'Acme Supply',
    weight: 212.4,
    outstanding: 118.2,
  },
  {
    id: 2,
    date: '2026-12-13',
    region: 'East',
    supplier: 'Northwind Traders',
    weight: 180.0,
    outstanding: -6.4,
  },
  {
    id: 3,
    date: '2026-12-12',
    region: 'North',
    supplier: 'Bluebird Goods',
    weight: 96.5,
    outstanding: 41.9,
  },
  {
    id: 4,
    date: '2026-12-11',
    region: 'West',
    supplier: 'Harbor Trading',
    weight: 201.1,
    outstanding: 12.0,
  },
  {
    id: 5,
    date: '2026-12-10',
    region: 'South',
    supplier: 'Acme Supply',
    weight: 150.3,
    outstanding: 87.5,
  },
];

export default defineDocs([
  {
    name: 'TexoPageShell',
    category: 'Page and layout',
    summary:
      'The top of every page: title and one-line description as a unit, primary actions on the right, an optional toolbar, then the page sections with a calm, even gap.',
    do: [
      'Start every page with it, exactly once.',
      'Keep the description to one sentence about scope or period ("Last 90 days, 12 accounts").',
      'Put page-wide controls (date range, view switch) in `toolbar`.',
      'Use `status` for a page-level state ("Draft", "Archived") as a quiet pill after the title.',
    ],
    dont: [
      'Do not add a second big title inside the page.',
      'Do not put more than two buttons in `actions`.',
    ],
    layout: 'block',
    examples: {
      Dashboard: () => (
        <TexoPageShell
          title="Invoice review"
          description="Every invoice compared with its purchase order. Last 90 days."
          actions={
            <BaseButton
              leftSection={<IconDownload size={16} />}
              variant="default"
            >
              Export
            </BaseButton>
          }
          toolbar={
            <TexoDateRangePicker
              value={['2026-09-19', '2026-12-17']}
              onChange={() => undefined}
              today={new Date('2026-12-17')}
            />
          }
        >
          <TexoKpiRow
            items={[
              {
                label: 'Total outstanding',
                value: 18240,
                format: 'currency',
                delta: -0.06,
                goodDirection: 'down',
                deltaLabel: 'vs previous 90 days',
              },
              { label: 'Units shipped', value: 48210, format: 'integer' },
            ]}
          />
          <TexoSection title="Needs attention" flush>
            <TexoItemList
              withBorder={false}
              items={[
                {
                  id: 1042,
                  title: 'Invoice #1042',
                  description: 'Acme Supply, due Dec 20',
                  status: { label: 'Overdue', color: 'red' },
                  meta: formatTexoValue(1180.2, 'currency'),
                },
                {
                  id: 1038,
                  title: 'Invoice #1038',
                  description: 'Harbor Trading, due Dec 22',
                  status: { label: 'Disputed', color: 'yellow' },
                  meta: formatTexoValue(412, 'currency'),
                },
              ]}
            />
          </TexoSection>
        </TexoPageShell>
      ),
    },
  },
  {
    name: 'TexoSection',
    category: 'Page and layout',
    summary:
      'A titled block of a page (one chart, one table, one list) on a single bordered surface.',
    do: [
      'Give every chart or list its own section with a title that says what it shows.',
      'Use `description` for the unit or method ("USD outstanding across open invoices").',
      'Use `variant="plain"` around a TexoTableView or TexoKpiRow, which draw their own surface.',
      'Use `flush` with a `TexoItemList withBorder={false}` for edge-to-edge rows under the title.',
    ],
    dont: [
      'Do not nest sections or put cards inside a section.',
      'Do not wrap every number in its own section: use TexoKpiRow.',
    ],
    layout: 'block',
    examples: {
      Chart: () => (
        <TexoSection
          title="Outstanding by supplier"
          description="USD unpaid across open invoices"
        >
          <BaseBarChart
            h={220}
            data={[
              { supplier: 'Acme Supply', outstanding: 6120 },
              { supplier: 'Bluebird Goods', outstanding: 4210 },
              { supplier: 'Harbor Trading', outstanding: 2080 },
            ]}
            dataKey="supplier"
            series={[
              { name: 'outstanding', label: 'Outstanding', color: 'primary.6' },
            ]}
            valueFormatter={(v) =>
              formatTexoValue(v, 'currency', { digits: 0 })
            }
          />
        </TexoSection>
      ),
    },
  },
  {
    name: 'TexoKpiRow',
    category: 'Business',
    summary:
      'The headline numbers of a page (two to six) on one bordered surface separated by hairlines.',
    do: [
      'Put the number the user asked about first.',
      'Use `format` (`currency`, `integer`, `percent`) instead of formatting strings yourself.',
      'Set `goodDirection="down"` for costs, so a drop shows as good news.',
      'Add `trend` (recent values, oldest first) for a small sparkline and `deltaLabel` for the comparison period.',
    ],
    dont: [
      'Do not build KPI rows from separate cards.',
      'Do not show more than six numbers; move the rest into a table.',
    ],
    layout: 'block',
    examples: {
      Overview: () => (
        <TexoKpiRow
          items={[
            {
              label: 'Total outstanding',
              value: 18240,
              format: 'currency',
              delta: -0.06,
              goodDirection: 'down',
              deltaLabel: 'vs previous 90 days',
              trend: [21400, 20900, 20100, 19800, 19950, 19100, 18240],
            },
            {
              label: 'Units shipped',
              value: 48210,
              format: 'integer',
              icon: <IconPackage size={16} />,
              delta: 0.123,
              deltaLabel: 'vs previous 90 days',
              trend: [39800, 41200, 40500, 43900, 45100, 46800, 48210],
            },
            {
              label: 'Accounts',
              value: 12,
              format: 'integer',
              icon: <IconUsers size={16} />,
              description: '2 added this quarter',
            },
            {
              label: 'On-time share',
              value: 0.64,
              format: 'percent',
              delta: 0,
              deltaLabel: 'no change',
              trend: [0.62, 0.65, 0.63, 0.64, 0.66, 0.63, 0.64],
            },
          ]}
        />
      ),
      Loading: () => (
        <TexoKpiRow
          loading
          items={[
            { label: 'Total outstanding', value: null, trend: [] },
            { label: 'Units shipped', value: null, trend: [] },
          ]}
        />
      ),
    },
  },
  {
    name: 'TexoStat',
    category: 'Business',
    summary:
      'One key number with label, change and context, for use inside a TexoKpiRow, a section or a detail panel.',
    do: [
      'Pass raw numbers with a `format`; the stat formats and compacts big values.',
      'Give `delta` as a ratio (0.12 = 12%); it shows as a quiet pill colored by `goodDirection`.',
      'Pass `trend` (even empty) while loading so the sparkline space is reserved.',
    ],
    dont: [
      'Do not color the value yourself; the delta carries good or bad news.',
    ],
    examples: {
      Default: () => (
        <TexoStat
          label="Saved this month"
          value={2140.5}
          format="currency"
          delta={0.12}
          deltaLabel="vs last month"
          trend={[1420, 1610, 1580, 1790, 1850, 2010, 2140.5]}
        />
      ),
    },
  },
  {
    name: 'TexoTableView',
    category: 'Business',
    summary:
      'A complete table for a page: search, filter chips, a date range, a Columns menu, sortable sticky headers, formatted cells, pagination and skeleton, error and empty states.',
    do: [
      'Use it for any list of records the user scans, sorts or filters.',
      'Give rows an `id` and columns a `format`; numbers right-align with tabular digits on their own.',
      'Pass `loading` and `error` straight from your data hook; loading shows skeleton rows shaped like the table.',
      'Use `render` for a status badge or a link; sorting still uses the raw value.',
      'Hide secondary columns with `defaultHiddenColumns`; users bring them back from the Columns menu.',
      'Put a view switch (a segmented control) in `toolbarStart`.',
    ],
    dont: [
      'Do not build tables from BaseTable by hand on a page; reach for TexoTableView first.',
      'Do not wrap it in a card; it draws its own surface.',
    ],
    layout: 'block',
    examples: {
      Invoices: () => (
        <TexoTableView
          rows={invoices}
          noun="invoice"
          search={['supplier', 'region']}
          dateKey="date"
          today={new Date('2026-12-17')}
          defaultSort={{ key: 'date', direction: 'desc' }}
          defaultHiddenColumns={['region']}
          onRowClick={() => undefined}
          toolbarStart={
            <BaseSegmentedControl
              data={['All', 'Open', 'Paid']}
              defaultValue="All"
            />
          }
          columns={[
            { key: 'date', label: 'Date', format: 'date' },
            { key: 'region', label: 'Region' },
            { key: 'supplier', label: 'Supplier' },
            {
              key: 'weight',
              label: 'Weight (kg)',
              format: 'number',
              formatOptions: { digits: 1 },
            },
            {
              key: 'outstanding',
              label: 'Outstanding',
              format: 'currency',
              render: (row) => (
                <BaseText
                  size="sm"
                  c={row.outstanding > 0 ? 'red' : 'teal'}
                  fw={500}
                >
                  {formatTexoValue(row.outstanding, 'currency')}
                </BaseText>
              ),
            },
          ]}
        />
      ),
      Loading: () => (
        <TexoTableView
          loading
          rows={invoices}
          pageSize={5}
          noun="invoice"
          columns={[
            { key: 'date', label: 'Date', format: 'date' },
            { key: 'supplier', label: 'Supplier' },
            { key: 'outstanding', label: 'Outstanding', format: 'currency' },
          ]}
        />
      ),
      Empty: () => (
        <TexoTableView
          rows={[] as { id: number; supplier: string }[]}
          columns={[{ key: 'supplier', label: 'Supplier' }]}
          emptyTitle="No invoices yet"
          emptyDescription="Invoices appear here after the first order is imported."
        />
      ),
    },
  },
  {
    name: 'TexoRecordDetail',
    category: 'Business',
    summary:
      'One record in a panel, drawer or modal (`variant="panel"`), or as a full record page (`variant="page"`) with a strip of key facts and sections on bordered surfaces.',
    do: [
      'Group fields into sections with short titles.',
      'Use `format` on values; use `wide` for long text.',
      'Use `render` for a link or a pill instead of the formatted value.',
      'Use `edit` for values the user fixes in place; `onSave` returns a promise and a rejection reverts the field (show your own toast).',
      'On a record page, put the three to five numbers that matter most in `facts`.',
    ],
    dont: [
      'Do not repeat the table row verbatim; show what the table hides.',
      'Do not make every field editable; only what the user actually changes.',
    ],
    layout: 'block',
    examples: {
      Page: () => (
        <TexoRecordDetail
          variant="page"
          title="Invoice #1042"
          subtitle="Acme Supply · Issued Dec 14, 2026"
          status={{ label: 'Overdue', color: 'red' }}
          actions={
            <BaseButton variant="default" leftSection={<IconMail size={16} />}>
              Send reminder
            </BaseButton>
          }
          facts={[
            { label: 'Amount', value: 1180.2, format: 'currency' },
            { label: 'Outstanding', value: 118.2, format: 'currency' },
            { label: 'Due', value: '2026-12-20', format: 'date' },
            { label: 'Terms', value: 'Net 30' },
          ]}
          sections={[
            {
              title: 'Details',
              fields: [
                {
                  label: 'Owner',
                  value: 'Dana Ortiz',
                  edit: { type: 'text', onSave: () => Promise.resolve() },
                },
                {
                  label: 'Region',
                  value: 'West',
                  edit: {
                    type: 'select',
                    options: ['North', 'South', 'East', 'West'],
                    onSave: () => Promise.resolve(),
                  },
                },
                {
                  label: 'Purchase order',
                  value: 'PO-2291',
                  render: <BaseAnchor size="sm">PO-2291</BaseAnchor>,
                },
                {
                  label: 'Weight (kg)',
                  value: 212.4,
                  format: 'number',
                  edit: { type: 'number', onSave: () => Promise.resolve() },
                },
              ],
            },
          ]}
        >
          <TexoSection title="Activity">
            <TexoActivity
              items={[
                {
                  id: 3,
                  title: 'Reminder sent',
                  description: 'To billing@acme.example',
                  time: '2026-12-16T09:30:00',
                  icon: <IconMail size={12} />,
                },
                {
                  id: 2,
                  title: 'Partial payment received',
                  time: '2026-12-15',
                  icon: <IconCheck size={12} />,
                  color: 'teal',
                },
                { id: 1, title: 'Invoice issued', time: '2026-12-14' },
              ]}
            />
          </TexoSection>
        </TexoRecordDetail>
      ),
      Invoice: () => (
        <TexoRecordDetail
          title="Invoice #1042"
          subtitle="West · Dec 14, 2026"
          status={{ label: 'Overdue', color: 'red' }}
          sections={[
            {
              fields: [
                { label: 'Supplier', value: 'Acme Supply' },
                { label: 'Weight (kg)', value: 212.4, format: 'number' },
                {
                  label: 'Billed per kg',
                  value: 3.412,
                  format: 'currency',
                  formatOptions: { digits: 3 },
                },
                {
                  label: 'List price per kg',
                  value: 2.511,
                  format: 'currency',
                  formatOptions: { digits: 3 },
                },
              ],
            },
            {
              title: 'Outcome',
              fields: [
                {
                  label: 'Outstanding balance',
                  value: 118.2,
                  format: 'currency',
                },
              ],
            },
          ]}
        />
      ),
    },
  },
  {
    name: 'TexoActivity',
    category: 'Business',
    summary:
      'A quiet timeline of what happened to a record (sent, paid, edited): small bullets on a hairline, a title, one line of detail and the time.',
    do: [
      'List events newest first with short past-tense titles ("Reminder sent").',
      'Give `time` as `YYYY-MM-DD` or an ISO timestamp; it is formatted for you.',
      'Use `icon` and `color` only for the events that matter (a payment, a failure).',
    ],
    dont: [
      'Do not use it for a list the user acts on; use TexoItemList or TexoTableView.',
    ],
    examples: {
      History: () => (
        <TexoActivity
          items={[
            {
              id: 4,
              title: 'Marked as paid',
              description: 'Bank transfer, reference 88213',
              time: '2026-12-17T14:05:00',
              icon: <IconCheck size={12} />,
              color: 'teal',
            },
            {
              id: 3,
              title: 'Reminder sent',
              description: 'To billing@northwind.example',
              time: '2026-12-15',
              icon: <IconMail size={12} />,
            },
            { id: 2, title: 'Amount corrected to $412.00', time: '2026-12-13' },
            { id: 1, title: 'Invoice issued', time: '2026-12-10' },
          ]}
        />
      ),
      Loading: () => <TexoActivity loading items={[]} />,
    },
  },
  {
    name: 'TexoItemList',
    category: 'Business',
    summary:
      'Flat rows separated by hairlines on one bordered surface, for short "needs attention" or "recent" lists on a dashboard.',
    do: [
      'Keep it short (five to eight rows) with `maxItems`, and link to the full table for more.',
      'Put the amount or date in `meta` and the state in `status`.',
      'Give rows `onClick` to open the record; they become buttons with a chevron on hover.',
      'Inside a `TexoSection flush`, pass `withBorder={false}`.',
    ],
    dont: [
      'Do not use it for long, sortable lists; use TexoTableView.',
      'Do not stack it inside another bordered card.',
    ],
    layout: 'block',
    examples: {
      Attention: () => (
        <TexoItemList
          maxItems={5}
          items={[
            {
              id: 1042,
              title: 'Invoice #1042',
              description: 'Acme Supply, due Dec 20',
              status: { label: 'Overdue', color: 'red' },
              meta: formatTexoValue(1180.2, 'currency'),
              onClick: () => undefined,
            },
            {
              id: 1038,
              title: 'Invoice #1038',
              description: 'Harbor Trading, due Dec 22',
              status: { label: 'Disputed', color: 'yellow' },
              meta: formatTexoValue(412, 'currency'),
              onClick: () => undefined,
            },
            {
              id: 1031,
              title: 'Invoice #1031',
              description: 'Bluebird Goods, due Dec 28',
              status: { label: 'Draft', color: 'gray' },
              meta: formatTexoValue(96.5, 'currency'),
              onClick: () => undefined,
            },
          ]}
        />
      ),
      Empty: () => (
        <TexoItemList items={[]} emptyText="Nothing needs attention." />
      ),
    },
  },
  {
    name: 'TexoListDetail',
    category: 'Page and layout',
    summary:
      'A list with a slide-out detail panel that resizes the list instead of covering it (a drawer on small screens).',
    do: [
      'Open it from `onRowClick` of a TexoTableView and pass the same id as `activeId`.',
      'Put a TexoRecordDetail in `detail`.',
    ],
    dont: [
      'Do not use a modal for record details the user compares against the list.',
    ],
    layout: 'block',
    examples: {
      Invoices: () => {
        const [state, setState] = useBaseSetState<{ open: number | null }>({
          open: 3,
        });
        const open = invoices.find((i) => i.id === state.open);
        return (
          <TexoListDetail
            label="Invoice details"
            onClose={() => setState({ open: null })}
            list={
              <TexoTableView
                rows={invoices}
                activeId={state.open}
                onRowClick={(row) => setState({ open: row.id })}
                columns={[
                  { key: 'date', label: 'Date', format: 'date' },
                  { key: 'supplier', label: 'Supplier' },
                  {
                    key: 'outstanding',
                    label: 'Outstanding',
                    format: 'currency',
                  },
                ]}
              />
            }
            detail={
              open ? (
                <TexoRecordDetail
                  title={`Invoice #${open.id}`}
                  subtitle={`${open.region} · ${formatTexoValue(open.date, 'date')}`}
                  sections={[
                    {
                      fields: [
                        { label: 'Supplier', value: open.supplier },
                        {
                          label: 'Outstanding',
                          value: open.outstanding,
                          format: 'currency',
                        },
                      ],
                    },
                  ]}
                />
              ) : null
            }
          />
        );
      },
    },
  },
  {
    name: 'TexoDateRangePicker',
    category: 'Dates and time',
    summary:
      'Date range input with quick picks (last 7, 30, 90 days, month and year to date) for toolbars and filters.',
    do: [
      'Pass `today` as the latest date in the data so quick picks cover real records.',
      'Keep the value as `YYYY-MM-DD` strings and send them to the API as is.',
    ],
    dont: ['Do not build a range from two separate date inputs.'],
    examples: {
      Toolbar: () => {
        const [state, setState] = useBaseSetState<{ range: TexoDateRange }>({
          range: ['2026-11-18', '2026-12-17'],
        });
        return (
          <TexoDateRangePicker
            value={state.range}
            onChange={(range) => setState({ range })}
            today={new Date('2026-12-17')}
          />
        );
      },
    },
  },
  {
    name: 'TexoFilterBar',
    category: 'Business',
    summary:
      'Search box, filter chips over typed fields, an optional date range and a result count, for lists you filter yourself or through the API.',
    do: [
      'Describe fields with a `kind` (`enum` with `options`, `number`, `date`, `string`).',
      'Use `applyTexoFilters(rows, filters)` to filter loaded rows.',
    ],
    dont: [
      'Do not use it above a TexoTableView that already has `filters`; that table renders its own bar.',
    ],
    layout: 'block',
    examples: {
      Suppliers: () => {
        const [state, setState] = useBaseSetState<{
          search: string;
          filters: TexoFilter[];
          range: TexoDateRange;
        }>({
          search: '',
          filters: [{ field: 'supplier', op: 'in', value: ['Acme Supply'] }],
          range: [null, null],
        });
        return (
          <TexoFilterBar
            fields={[
              {
                name: 'supplier',
                kind: 'enum',
                label: 'Supplier',
                options: ['Acme Supply', 'Northwind Traders', 'Bluebird Goods'],
              },
              { name: 'weight', kind: 'number', label: 'Weight (kg)' },
            ]}
            filters={state.filters}
            onFiltersChange={(filters) => setState({ filters })}
            search={state.search}
            onSearchChange={(search) => setState({ search })}
            dateRange={{
              value: state.range,
              onChange: (range) => setState({ range }),
              today: new Date('2026-12-17'),
            }}
            total={42}
            noun="invoice"
            actions={
              <BaseButton leftSection={<IconPlus size={16} />}>
                New invoice
              </BaseButton>
            }
          />
        );
      },
    },
  },
  {
    name: 'TexoAsync',
    category: 'Feedback and states',
    summary:
      'Shows the right state for data from a hook: error with retry, loading skeleton, empty state, or the content.',
    do: [
      'Wrap every data-driven block: `<TexoAsync loading={loading} error={error} empty={rows.length === 0}>`.',
      'Write an `emptyTitle` that names the missing thing.',
    ],
    dont: ['Do not render "Loading..." text or raw error strings yourself.'],
    examples: {
      Empty: () => (
        <TexoAsync
          empty
          emptyTitle="No accounts assigned"
          emptyDescription="Accounts assigned to you show up here."
        >
          <BaseText>Never shown</BaseText>
        </TexoAsync>
      ),
    },
  },
  {
    name: 'TexoEmptyState',
    category: 'Feedback and states',
    summary: 'Nothing to show: says why and offers the one next step.',
    do: [
      'Explain the reason in the description and offer one action that fixes it.',
    ],
    dont: ['Do not use it for errors; use TexoErrorState.'],
    examples: {
      Filters: () => (
        <TexoEmptyState
          title="No invoices in this range"
          description="Widen the dates or clear the supplier filter."
          action={<BaseButton variant="default">Clear filters</BaseButton>}
        />
      ),
    },
  },
  {
    name: 'TexoLoadingState',
    category: 'Feedback and states',
    summary: 'Skeleton lines while data loads, so the layout does not jump.',
    do: ['Match `rows` to the size of what is loading.'],
    examples: { Default: () => <TexoLoadingState rows={3} /> },
  },
  {
    name: 'TexoErrorState',
    category: 'Feedback and states',
    summary: 'A failed load: what failed, the reason, and a retry.',
    do: [
      'Pass the error from the hook as is; give `onRetry` when the load can be repeated.',
    ],
    examples: {
      Default: () => (
        <TexoErrorState
          title="Could not load invoices"
          error={new Error('The data service did not answer.')}
          onRetry={() => undefined}
        />
      ),
    },
  },
  {
    name: 'useTexoChartColors',
    category: 'Hooks and APIs',
    summary:
      'Chart series colors from the theme tokens (primary first, then accents) as Mantine color names for @texo/ui charts.',
    do: [
      "Use it for multi-series charts so colors follow the user's theme.",
      "Single-series charts can use `color: 'primary.6'`.",
    ],
    dont: ['Do not hardcode hex colors in chart series.'],
    examples: {
      Series: () => {
        const colors = useTexoChartColors();
        return (
          <BaseBarChart
            h={200}
            data={[
              { month: 'Oct', paid: 4100, wholesale: 3420 },
              { month: 'Nov', paid: 4380, wholesale: 3610 },
              { month: 'Dec', paid: 3920, wholesale: 3300 },
            ]}
            dataKey="month"
            withLegend
            series={[
              { name: 'paid', label: 'Paid', color: colors[0] },
              { name: 'wholesale', label: 'Wholesale', color: colors[1] },
            ]}
          />
        );
      },
    },
  },
  {
    name: 'formatTexoValue',
    category: 'Hooks and APIs',
    summary:
      'Formats numbers, money, ratios and calendar dates the same way stats and tables do.',
    do: [
      "`formatTexoValue(1234.5, 'currency')` gives `$1,234.50`; `percent` takes a ratio; `YYYY-MM-DD` dates never shift a day.",
    ],
    examples: {
      Values: () => (
        <BaseText size="sm">
          {formatTexoValue(1234.5, 'currency')} ·{' '}
          {formatTexoValue(0.125, 'percent')} ·{' '}
          {formatTexoValue('2026-12-01', 'date')}{' '}
          <BaseBadge variant="light">
            {formatTexoValue(48210, 'integer')} units
          </BaseBadge>
        </BaseText>
      ),
    },
  },
]);
