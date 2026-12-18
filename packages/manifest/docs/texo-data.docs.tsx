import {
  BaseBadge,
  BaseGroup,
  BaseBox,
  BaseStack,
  BaseText,
  BaseTextInput,
  TexoBoard,
  TexoDataTable,
  TexoFieldList,
  TexoMarkdown,
  TexoTable,
  formatTexoValue,
  useBaseListState,
  useBaseSetState,
  type TexoDataTableSort,
  type TexoFieldListItem,
} from '@texo/ui';

import { defineDocs } from './define';

const suppliers = [
  'Acme Supply',
  'Northwind Traders',
  'Bluebird Goods',
  'Harbor Trading',
];

const orderRows = Array.from({ length: 5000 }, (_, i) => ({
  id: `O-${10000 + i}`,
  account: `A-${String((i % 15) + 1).padStart(2, '0')}`,
  supplier: suppliers[i % suppliers.length],
  units: 80 + ((i * 37) % 140),
  total: Math.round((80 + ((i * 37) % 140)) * (3.6 + (i % 9) / 20) * 100) / 100,
}));

const invoiceFields: TexoFieldListItem[] = [
  {
    id: 'number',
    label: 'Invoice number',
    description: 'Printed on the supplier receipt',
    kind: 'text',
    badges: ['Required', 'Unique'],
  },
  { id: 'date', label: 'Order date', kind: 'date', badges: ['Required'] },
  { id: 'units', label: 'Units', kind: 'number' },
  {
    id: 'supplier',
    label: 'Supplier',
    description: 'Links to the supplier record',
    kind: 'relation',
  },
  {
    id: 'payment',
    label: 'Payment',
    kind: 'group',
    children: [
      {
        id: 'payment.method',
        label: 'Method',
        description: 'Card, ACH or check',
        kind: 'enum',
      },
      { id: 'payment.reconciled', label: 'Reconciled', kind: 'boolean' },
    ],
  },
];

const orders = [
  {
    id: 'ORD-4821',
    customer: 'Harbor Logistics',
    amount: 4280,
    status: 'quoted',
  },
  {
    id: 'ORD-4822',
    customer: 'Bayside Grocers',
    amount: 1960,
    status: 'quoted',
  },
  {
    id: 'ORD-4815',
    customer: 'Northline Builders',
    amount: 7340,
    status: 'dispatched',
  },
  {
    id: 'ORD-4809',
    customer: 'Cedar Farms',
    amount: 2510,
    status: 'delivered',
  },
  {
    id: 'ORD-4811',
    customer: 'Metro Hardware',
    amount: 3890,
    status: 'delivered',
  },
];

const orderStages = [
  { id: 'quoted', label: 'Quoted' },
  { id: 'dispatched', label: 'Dispatched' },
  { id: 'delivered', label: 'Delivered' },
];

const weeklySummary = `### Sales review, week of Dec 8

Outstanding **$412.60** on 9 of 61 invoices, down from $588.10 the week before.

- **Acme Supply** was billed $0.48 per unit over contract on 5 orders.
- Acme Supply ordered twice on Dec 11; the second order was 38 units.

| Supplier | Orders | Outstanding |
| --- | ---: | ---: |
| Acme Supply | 5 | $301.20 |
| Northwind Traders | 3 | $88.40 |
| Harbor Trading | 1 | $23.00 |`;

export default defineDocs([
  {
    name: 'TexoTable',
    category: 'Data display',
    summary:
      'A themed static table (rows of ready-made cells with optional row checkboxes) for small lists inside a panel or a settings page.',
    do: [
      'Give every row a string `id`; cells are any node, so put formatted text or a `BaseBadge` in them.',
      'Set `align: "right"` on numeric columns and turn on `selectable` only when there is a bulk action.',
    ],
    dont: [
      'Do not use it for record lists that need search, sorting or paging; use `TexoTableView` (or `TexoDataTable` for 10k+ rows).',
    ],
    layout: 'block',
    examples: {
      'Open invoices': () => (
        <TexoTable
          selectable
          columns={[
            { key: 'invoice', label: 'Invoice' },
            { key: 'supplier', label: 'Supplier' },
            { key: 'status', label: 'Status' },
            { key: 'amount', label: 'Amount', align: 'right' },
          ]}
          rows={[
            {
              id: 'INV-2291',
              invoice: 'INV-2291',
              supplier: 'Acme Supply',
              status: (
                <BaseBadge variant="light" color="red">
                  Overdue
                </BaseBadge>
              ),
              amount: formatTexoValue(1840.5, 'currency'),
            },
            {
              id: 'INV-2304',
              invoice: 'INV-2304',
              supplier: 'Northwind Traders',
              status: (
                <BaseBadge variant="light" color="yellow">
                  Due soon
                </BaseBadge>
              ),
              amount: formatTexoValue(962, 'currency'),
            },
            {
              id: 'INV-2310',
              invoice: 'INV-2310',
              supplier: 'Harbor Trading',
              status: (
                <BaseBadge variant="light" color="gray">
                  Draft
                </BaseBadge>
              ),
              amount: formatTexoValue(410.25, 'currency'),
            },
          ]}
        />
      ),
    },
  },
  {
    name: 'TexoFieldList',
    category: 'Data display',
    summary:
      'A sortable, nestable list of field definitions (kind icon, label, description, badges, edit and remove) for schema or form builders.',
    do: [
      'Own the items in state and apply `onReorder(parentId, orderedIds)` to the right level (`null` is the root).',
      'Open one inline editor at a time with `editing` and `renderEditor`.',
    ],
    dont: [
      'Do not use it to show record data; it describes fields, not values.',
    ],
    layout: 'block',
    examples: {
      'Invoice fields': () => {
        const [items, handlers] = useBaseListState(invoiceFields);
        const [state, setState] = useBaseSetState<{ editing: string | null }>({
          editing: null,
        });
        return (
          <TexoFieldList
            items={items}
            editing={state.editing}
            onEdit={(id) =>
              setState({ editing: state.editing === id ? null : id })
            }
            onRemove={(id) => handlers.filter((item) => item.id !== id)}
            onReorder={(parentId, ids) =>
              parentId === null
                ? handlers.setState(
                    ids.map((id) => items.find((item) => item.id === id)!),
                  )
                : handlers.applyWhere(
                    (item) => item.id === parentId,
                    (item) => ({
                      ...item,
                      children: ids.map(
                        (id) =>
                          item.children!.find((child) => child.id === id)!,
                      ),
                    }),
                  )
            }
            renderEditor={(item) => (
              <BaseTextInput
                label="Label"
                defaultValue={item.label}
                description={`Shown on the invoice form as "${item.label}"`}
              />
            )}
          />
        );
      },
    },
  },
  {
    name: 'TexoDataTable',
    category: 'Data display',
    summary:
      'A virtualized, keyboard-navigable table for very large lists (10k+ rows) with multi-key sorting, selection and paging on scroll.',
    do: [
      'Put it in a flex column with a fixed height (`BaseStack h={...} gap={0}`); it fills that height and scrolls inside.',
      'Sorting is controlled: keep `sort` in state and sort `rows` yourself (or on the server) when `onSortChange` fires.',
      'Format numbers in `renderCell` and set `align: "right"` on their columns.',
    ],
    dont: [
      'Do not use it for normal page lists; `TexoTableView` adds search, filters and pagination.',
    ],
    layout: 'block',
    examples: {
      Orders: () => {
        const [state, setState] = useBaseSetState<{
          sort: TexoDataTableSort[];
          selected: string[];
        }>({
          sort: [{ field: 'total', direction: 'desc' }],
          selected: [],
        });
        const rows = [...orderRows].sort((a, b) => {
          for (const { field, direction } of state.sort) {
            const x = a[field as keyof typeof a];
            const y = b[field as keyof typeof b];
            if (x !== y)
              return (x < y ? -1 : 1) * (direction === 'asc' ? 1 : -1);
          }
          return 0;
        });
        return (
          <BaseStack h={320} gap={0}>
            <TexoDataTable
              rows={rows}
              columns={[
                { key: 'id', label: 'Order', width: 120 },
                { key: 'account', label: 'Account', width: 100 },
                { key: 'supplier', label: 'Supplier' },
                { key: 'units', label: 'Units', align: 'right', width: 120 },
                { key: 'total', label: 'Total', align: 'right', width: 140 },
              ]}
              renderCell={(column, value) =>
                column.key === 'total'
                  ? formatTexoValue(value, 'currency')
                  : column.key === 'units'
                    ? formatTexoValue(value, 'integer')
                    : String(value)
              }
              sort={state.sort}
              onSortChange={(sort) => setState({ sort })}
              selectable
              selected={state.selected}
              onSelectedChange={(selected) => setState({ selected })}
            />
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'TexoBoard',
    category: 'Data display',
    summary:
      'A kanban board over one status field: one column per status with its cards and count, drag a card to change its status.',
    do: [
      'Build columns from your records (one per status option) and update the record in `onMove(cardId, columnId)`.',
      'Keep cards to two or three lines: an id or title, the customer, one formatted number.',
      'Give the board a container with a fixed `h`; columns scroll inside it.',
    ],
    dont: [
      'Do not use it for more than about six statuses; use `TexoTableView` with a status filter.',
    ],
    layout: 'block',
    examples: {
      'Order pipeline': () => {
        const [items, handlers] = useBaseListState(orders);
        return (
          <BaseBox h={300}>
            <TexoBoard
              columns={orderStages.map((stage) => {
                const cards = items.filter(
                  (order) => order.status === stage.id,
                );
                return { ...stage, cards, total: cards.length };
              })}
              onMove={(cardId, column) =>
                handlers.applyWhere(
                  (order) => order.id === cardId,
                  (order) => ({ ...order, status: column }),
                )
              }
              renderCard={(order) => (
                <BaseStack gap="2xs">
                  <BaseGroup justify="space-between" gap="xs">
                    <BaseText size="sm" fw={600}>
                      {order.customer}
                    </BaseText>
                    <BaseText size="sm">
                      {formatTexoValue(order.amount, 'currency', { digits: 0 })}
                    </BaseText>
                  </BaseGroup>
                  <BaseText size="xs" c="dimmed">
                    {order.id}
                  </BaseText>
                </BaseStack>
              )}
            />
          </BaseBox>
        );
      },
    },
  },
  {
    name: 'TexoMarkdown',
    category: 'Data display',
    summary:
      'Safe GitHub-flavored Markdown (headings, lists, tables, links) in theme typography, for notes, AI summaries and help text.',
    do: [
      'Use it for text that arrives as Markdown (assistant answers, notes); raw HTML is ignored and unsafe links are dropped.',
      'Set `size` to match the surrounding text (`sm` in panels).',
    ],
    dont: [
      'Do not build page layout from Markdown; use components for structure and Markdown only for prose.',
    ],
    examples: {
      'Weekly summary': () => (
        <TexoMarkdown size="sm">{weeklySummary}</TexoMarkdown>
      ),
    },
  },
]);
