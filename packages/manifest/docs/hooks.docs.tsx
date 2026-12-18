import {
  IconCheck,
  IconCopy,
  IconPlus,
  IconSearch,
  IconTrash,
  IconUpload,
  IconDownload,
  IconUsers,
} from '@tabler/icons-react';
import {
  BaseActionIcon,
  BaseButton,
  BaseGroup,
  BaseSegmentedControl,
  BaseSelect,
  BaseSpotlight,
  BaseStack,
  BaseSwitch,
  BaseText,
  BaseTextInput,
  baseModals,
  baseNotifications,
  baseSpotlight,
  useBaseClipboard,
  useBaseDebouncedValue,
  useBaseDisclosure,
  useBaseInputState,
  useBaseListState,
  useBaseMediaQuery,
  useBaseSetState,
  useBaseToggle,
} from '@texo/ui';

import { defineDocs } from './define';

const customers = [
  'Acme Logistics',
  'Bluewater Freight',
  'Cedar Hauling',
  'Delta Movers',
  'Evergreen Transport',
  'Fairway Couriers',
];

const spotlightActions = [
  {
    id: 'upload-invoice',
    label: 'Upload invoice',
    description: 'Check a supplier invoice against wholesale prices',
    leftSection: <IconUpload size={18} />,
    onClick: () =>
      baseNotifications.show({ message: 'Choose an invoice to upload' }),
  },
  {
    id: 'export-audit',
    label: 'Export audit',
    description: 'Download every order for the period as CSV',
    leftSection: <IconDownload size={18} />,
    onClick: () =>
      baseNotifications.show({ message: 'Preparing invoice-audit.csv' }),
  },
  {
    id: 'add-customer',
    label: 'Add customer',
    description: 'Register a new customer and its billing contact',
    leftSection: <IconUsers size={18} />,
    onClick: () =>
      baseNotifications.show({ message: 'Opening the new customer form' }),
  },
];

export default defineDocs([
  {
    name: 'baseNotifications',
    category: 'Hooks and APIs',
    summary:
      'Shows a toast after an action finishes (saved, exported, failed) with `baseNotifications.show({ title, message, color })`; the provider renders it.',
    do: [
      'Show one after every action whose result is not visible on the page (export started, invoice sent).',
      'Use `color="teal"` with `IconCheck` for success and `color="red"` for failure, with a message that says what happened.',
      'Use `baseNotifications.update` with the same `id` to turn a `loading` toast into its result.',
    ],
    dont: ['Do not toast on page load or for every keystroke save.'],
    examples: {
      Success: () => (
        <BaseButton
          onClick={() =>
            baseNotifications.show({
              title: 'Invoice sent',
              message: 'Invoice 4821 was emailed to Acme Logistics.',
              color: 'teal',
              icon: <IconCheck size={18} />,
            })
          }
        >
          Send invoice
        </BaseButton>
      ),
    },
  },
  {
    name: 'baseModals',
    category: 'Hooks and APIs',
    summary:
      'Opens ready-made modals imperatively; `baseModals.openConfirmModal` is the standard "are you sure" step before a destructive action.',
    do: [
      'Name the exact thing that will be lost in the title and say whether it can be undone.',
      'Label buttons with the action ("Delete customer"), not "Yes"; set `confirmProps: { color: \'red\' }` for destructive actions.',
    ],
    dont: [
      'Do not confirm actions that are easy to undo; act and offer undo in a notification instead.',
    ],
    examples: {
      ConfirmDelete: () => (
        <BaseButton
          color="red"
          variant="light"
          leftSection={<IconTrash size={16} />}
          onClick={() =>
            baseModals.openConfirmModal({
              title: 'Delete customer Acme Supply?',
              children: (
                <BaseText size="sm">
                  Its 412 orders and 2 invoices are deleted too. This cannot be
                  undone.
                </BaseText>
              ),
              labels: { confirm: 'Delete customer', cancel: 'Keep customer' },
              confirmProps: { color: 'red' },
              onConfirm: () =>
                baseNotifications.show({
                  message: 'Acme Supply deleted',
                  color: 'teal',
                }),
            })
          }
        >
          Delete customer
        </BaseButton>
      ),
    },
  },
  {
    name: 'baseSpotlight',
    category: 'Hooks and APIs',
    summary:
      "Opens and closes the page's `BaseSpotlight` from anywhere: `baseSpotlight.open()`, `.close()`, `.toggle()`.",
    do: [
      'Render one `BaseSpotlight` per page and open it from a visible search button as well as Cmd+K.',
    ],
    dont: [
      'Do not call it when no `BaseSpotlight` is rendered; nothing will open.',
    ],
    examples: {
      SearchButton: () => (
        <>
          <BaseButton
            variant="default"
            leftSection={<IconSearch size={16} />}
            onClick={() => baseSpotlight.open()}
          >
            Search actions
          </BaseButton>
          <BaseSpotlight
            actions={spotlightActions}
            nothingFound="No matching actions"
            highlightQuery
            searchProps={{
              leftSection: <IconSearch size={18} />,
              placeholder: 'Search actions',
            }}
          />
        </>
      ),
    },
  },
  {
    name: 'useBaseDisclosure',
    category: 'Hooks and APIs',
    summary:
      'A boolean with `open`, `close` and `toggle` handlers, the standard state for modals, drawers, popovers and show-more sections.',
    do: [
      'Use one disclosure per overlay and pass `close` straight to its `onClose`.',
      'Start closed (`useBaseDisclosure(false)`).',
    ],
    examples: {
      ShowMore: () => {
        const [opened, { toggle }] = useBaseDisclosure(false);
        return (
          <BaseStack gap="xs" align="flex-start">
            <BaseText size="sm">
              Invoice 4821 from Acme Supply, $826.20 for 212.4 units.
            </BaseText>
            {opened && (
              <BaseText size="sm" c="dimmed">
                The contract price was $3.12 per unit, so the expected total was
                $737.03. You were billed $89.17 extra.
              </BaseText>
            )}
            <BaseButton variant="subtle" size="xs" onClick={toggle}>
              {opened ? 'Hide calculation' : 'Show calculation'}
            </BaseButton>
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'useBaseSetState',
    category: 'Hooks and APIs',
    summary:
      'Object state with a merging setter (`setState({ status })` keeps the other fields), for filter panels and small forms.',
    do: [
      'Keep related fields of one block in one state object.',
      'Pass only the changed fields to the setter.',
    ],
    dont: ['Do not use it for validated forms; use `useBaseForm`.'],
    examples: {
      Filters: () => {
        const [filters, setFilters] = useBaseSetState({
          supplier: 'All suppliers',
          overdueOnly: true,
        });
        return (
          <BaseStack gap="sm">
            <BaseSelect
              label="Supplier"
              data={[
                'All suppliers',
                'Acme Supply',
                'Northwind Traders',
                'Harbor Trading',
              ]}
              value={filters.supplier}
              onChange={(supplier) =>
                setFilters({ supplier: supplier ?? 'All suppliers' })
              }
            />
            <BaseSwitch
              label="Only overdue invoices"
              checked={filters.overdueOnly}
              onChange={(event) =>
                setFilters({ overdueOnly: event.currentTarget.checked })
              }
            />
            <BaseText size="sm" c="dimmed">
              {filters.supplier},{' '}
              {filters.overdueOnly ? 'overdue only' : 'all invoices'}
            </BaseText>
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'useBaseInputState',
    category: 'Hooks and APIs',
    summary:
      'State for a single input whose setter accepts the change event or a value, so it plugs straight into `onChange`.',
    do: [
      'Use it for one standalone input; group several fields with `useBaseSetState` or `useBaseForm`.',
    ],
    examples: {
      Note: () => {
        const [note, setNote] = useBaseInputState('');
        return (
          <BaseStack gap="2xs">
            <BaseTextInput
              label="Note for the courier"
              placeholder="Deliver to Northwind Traders, dock 9"
              value={note}
              onChange={setNote}
            />
            <BaseText size="xs" c="dimmed">
              {note.length} of 120 characters
            </BaseText>
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'useBaseToggle',
    category: 'Hooks and APIs',
    summary:
      'Cycles through a fixed list of values (list or chart, ascending or descending) with one `toggle` call.',
    do: [
      'Pass the options as a tuple; `toggle()` moves to the next, `toggle(value)` jumps to one.',
    ],
    dont: ['Do not use it for plain open and closed; use `useBaseDisclosure`.'],
    examples: {
      View: () => {
        const [view, toggle] = useBaseToggle(['List', 'Chart']);
        return (
          <BaseGroup justify="space-between">
            <BaseText size="sm">
              Showing orders as a {view.toLowerCase()}
            </BaseText>
            <BaseSegmentedControl
              size="xs"
              data={['List', 'Chart']}
              value={view}
              onChange={(value) => toggle(value)}
            />
          </BaseGroup>
        );
      },
    },
  },
  {
    name: 'useBaseDebouncedValue',
    category: 'Hooks and APIs',
    summary:
      'A copy of a value that updates only after it stops changing, so search boxes filter or query once the user pauses typing.',
    do: [
      'Debounce search text by about 300 ms before filtering or calling the API.',
      'Show results from the debounced value, the input from the live one.',
    ],
    examples: {
      CustomerSearch: () => {
        const [query, setQuery] = useBaseInputState('');
        const [debounced] = useBaseDebouncedValue(query, 300);
        const matches = customers.filter((name) =>
          name.toLowerCase().includes(debounced.toLowerCase()),
        );
        return (
          <BaseStack gap="xs">
            <BaseTextInput
              aria-label="Search customers"
              placeholder="Search customers"
              leftSection={<IconSearch size={16} />}
              value={query}
              onChange={setQuery}
            />
            <BaseText size="sm" c="dimmed">
              {matches.length ? matches.join(', ') : 'No customers match'}
            </BaseText>
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'useBaseListState',
    category: 'Hooks and APIs',
    summary:
      'An array with handlers (`append`, `remove`, `setItemProp`, `reorder`), for editable lists like route stops or invoice lines.',
    do: [
      'Use the handlers instead of copying the array yourself.',
      'Give each item a stable id for its `key`.',
    ],
    examples: {
      RouteStops: () => {
        const [stops, handlers] = useBaseListState([
          { id: 1, name: 'Depot, Fresno' },
          { id: 2, name: 'Acme Logistics, Modesto' },
        ]);
        return (
          <BaseStack gap="xs">
            {stops.map((stop, index) => (
              <BaseGroup key={stop.id} justify="space-between" wrap="nowrap">
                <BaseText size="sm">
                  {index + 1}. {stop.name}
                </BaseText>
                <BaseActionIcon
                  variant="subtle"
                  color="gray"
                  aria-label={`Remove ${stop.name}`}
                  onClick={() => handlers.remove(index)}
                >
                  <IconTrash size={16} />
                </BaseActionIcon>
              </BaseGroup>
            ))}
            <BaseButton
              variant="default"
              size="xs"
              leftSection={<IconPlus size={16} />}
              onClick={() =>
                handlers.append({
                  id: Math.max(0, ...stops.map((s) => s.id)) + 1,
                  name: 'Bluewater Freight, Stockton',
                })
              }
            >
              Add stop
            </BaseButton>
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'useBaseMediaQuery',
    category: 'Hooks and APIs',
    summary:
      'Whether a CSS media query matches right now, for layout choices that props cannot express (fewer columns, a drawer instead of a sidebar).',
    do: [
      'Prefer responsive props (`cols={{ base: 1, sm: 2 }}`, `visibleFrom`) first; use the hook only when the component tree itself must change.',
      'Use em-based breakpoints that match the theme (`48em` is `sm`).',
    ],
    examples: {
      Layout: () => {
        const wide = useBaseMediaQuery('(min-width: 48em)');
        return (
          <BaseText size="sm">
            {wide
              ? 'Wide screen: filters show in a sidebar.'
              : 'Narrow screen: filters open in a drawer.'}
          </BaseText>
        );
      },
    },
  },
  {
    name: 'useBaseClipboard',
    category: 'Hooks and APIs',
    summary:
      'Copies text to the clipboard and reports `copied` for a short time, for copy buttons next to IDs, links and keys.',
    do: [
      'Swap the icon and label while `copied` is true so the user sees it worked.',
      'Set `timeout` to about 1500 ms.',
    ],
    dont: ['Do not copy secrets without showing which one was copied.'],
    examples: {
      InvoiceNumber: () => {
        const clipboard = useBaseClipboard({ timeout: 1500 });
        return (
          <BaseGroup gap="xs">
            <BaseText size="sm" fw={500}>
              INV-2026-4821
            </BaseText>
            <BaseButton
              variant="subtle"
              size="xs"
              color={clipboard.copied ? 'teal' : 'gray'}
              leftSection={
                clipboard.copied ? (
                  <IconCheck size={16} />
                ) : (
                  <IconCopy size={16} />
                )
              }
              onClick={() => clipboard.copy('INV-2026-4821')}
            >
              {clipboard.copied ? 'Copied' : 'Copy'}
            </BaseButton>
          </BaseGroup>
        );
      },
    },
  },
]);
