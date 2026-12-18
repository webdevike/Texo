import {
  IconCheck,
  IconCopy,
  IconDownload,
  IconFilter,
  IconLayoutGrid,
  IconLayoutList,
  IconPackage,
  IconPencil,
  IconPlus,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';
import {
  BaseActionBar,
  BaseActionIcon,
  BaseBox,
  BaseButton,
  BaseCheckbox,
  BaseCloseButton,
  BaseCopyButton,
  BaseDownloadTrigger,
  BaseFileButton,
  BaseGroup,
  BaseStack,
  BaseText,
  BaseToggle,
  BaseToolbar,
  BaseTooltip,
  BaseUnstyledButton,
  useBaseInputState,
} from '@texo/ui';

import { defineDocs } from './define';

const openInvoices = [
  { id: 'INV-2041', supplier: 'Harbor Trading', amount: '$1,326.40' },
  { id: 'INV-2038', supplier: 'Acme Supply', amount: '$842.10' },
  { id: 'INV-2033', supplier: 'Bluebird Goods', amount: '$517.75' },
];

const invoiceCsv =
  'invoice,supplier,amount\nINV-2041,Harbor Trading,1326.40\nINV-2038,Acme Supply,842.10\n';

export default defineDocs([
  {
    name: 'BaseButton',
    category: 'Buttons and actions',
    summary:
      'The standard button for actions: one filled primary action per view, `default` or `light` for the rest.',
    do: [
      'Keep one filled (default variant) button per view for the main action; use `variant="default"` for secondary actions and `"subtle"` for low-stakes ones.',
      'Label with a verb and the object ("Export invoices", "Add customer"); add a 16 px Tabler icon in `leftSection` when it helps scanning.',
      'Pass `loading` while the action runs instead of disabling the button with no feedback.',
    ],
    dont: [
      'Do not use `color="red"` filled buttons except for the confirm step of a destructive action.',
      'Do not line up more than two or three buttons; move the rest into a BaseMenu.',
    ],
    examples: {
      'Primary and secondary': () => (
        <BaseGroup gap="xs">
          <BaseButton leftSection={<IconPlus size={16} />}>
            Add customer
          </BaseButton>
          <BaseButton
            variant="default"
            leftSection={<IconDownload size={16} />}
          >
            Export
          </BaseButton>
        </BaseGroup>
      ),
      States: () => (
        <BaseGroup gap="xs">
          <BaseButton loading>Saving</BaseButton>
          <BaseButton variant="light">Approve invoice</BaseButton>
          <BaseButton variant="subtle" color="gray">
            Cancel
          </BaseButton>
          <BaseButton disabled>Send reminder</BaseButton>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseActionIcon',
    category: 'Buttons and actions',
    summary:
      'An icon-only button, for compact row actions (edit, delete, copy) and toolbar controls where the icon is unambiguous.',
    do: [
      'Always set `aria-label` and wrap it in a BaseTooltip with the same words.',
      'Use `variant="subtle"` or `"default"` in rows and toolbars; icon size 16.',
    ],
    dont: [
      'Do not use an icon-only button for the main action of a page; use BaseButton with a label.',
    ],
    examples: {
      'Row actions': () => (
        <BaseGroup gap="2xs">
          <BaseTooltip label="Edit customer">
            <BaseActionIcon
              variant="subtle"
              color="gray"
              aria-label="Edit customer"
            >
              <IconPencil size={16} />
            </BaseActionIcon>
          </BaseTooltip>
          <BaseTooltip label="Delete customer">
            <BaseActionIcon
              variant="subtle"
              color="red"
              aria-label="Delete customer"
            >
              <IconTrash size={16} />
            </BaseActionIcon>
          </BaseTooltip>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseCloseButton',
    category: 'Buttons and actions',
    summary:
      'A small X button with the right size and label, for dismissing a panel, a chip or a floating element you built.',
    do: [
      'Set `aria-label` to what it closes ("Close notes").',
      'Place it in the top right of the element it closes.',
    ],
    dont: ['Do not add one to BaseModal or BaseDrawer; they render their own.'],
    examples: {
      'Dismissible row': () => (
        <BaseGroup justify="space-between" wrap="nowrap">
          <BaseText size="sm">Filter: supplier is Acme Supply</BaseText>
          <BaseCloseButton size="sm" aria-label="Remove supplier filter" />
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseUnstyledButton',
    category: 'Buttons and actions',
    summary:
      'A button with no visual style, for making a custom block (a list row, a tile) clickable and keyboard accessible.',
    do: [
      'Use it when a whole row or tile is the click target, so it gets focus and keyboard support for free.',
      'Give it a quiet hover through the theme (`bg` on hover via a class or a parent), never a shadow or lift.',
    ],
    dont: [
      'Do not use it for normal actions; BaseButton and BaseActionIcon carry the right states.',
    ],
    examples: {
      'Clickable row': () => (
        <BaseUnstyledButton
          w="100%"
          p="xs"
          style={{ borderRadius: 'var(--mantine-radius-sm)' }}
        >
          <BaseGroup justify="space-between" wrap="nowrap">
            <BaseGroup gap="sm" wrap="nowrap">
              <IconPackage size={18} />
              <BaseStack gap="2xs">
                <BaseText size="sm" fw={600}>
                  Order 4821, Sam Okafor
                </BaseText>
                <BaseText size="xs" c="dimmed">
                  Reno warehouse to Sparks, ETA 4:10 PM
                </BaseText>
              </BaseStack>
            </BaseGroup>
            <BaseText size="sm" c="dimmed">
              View
            </BaseText>
          </BaseGroup>
        </BaseUnstyledButton>
      ),
    },
  },
  {
    name: 'BaseCopyButton',
    category: 'Buttons and actions',
    summary:
      'Copies a value to the clipboard and tells its child whether it just did, for ids, links and keys users paste elsewhere.',
    do: [
      'Render a button or action icon from the `copied` flag: swap the icon to a check and the label to "Copied".',
      'Keep `timeout` around 2000 ms so the confirmation is noticed.',
    ],
    examples: {
      'Copy invoice link': () => (
        <BaseCopyButton
          value="https://app.example.com/invoices/INV-2041"
          timeout={2000}
        >
          {({ copied, copy }) => (
            <BaseButton
              size="xs"
              variant={copied ? 'light' : 'default'}
              color={copied ? 'teal' : undefined}
              leftSection={
                copied ? <IconCheck size={16} /> : <IconCopy size={16} />
              }
              onClick={copy}
            >
              {copied ? 'Copied' : 'Copy invoice link'}
            </BaseButton>
          )}
        </BaseCopyButton>
      ),
    },
  },
  {
    name: 'BaseDownloadTrigger',
    category: 'Buttons and actions',
    summary:
      'Turns a string, Blob or async generator into a file download from any button, for exports built on the client.',
    do: [
      'Pass `data` as a function when building the file is slow, and show `loading` on the button.',
      'Name the file after what and when (`invoices-2026-12.csv`) and set `mimeType`.',
    ],
    dont: [
      'Do not use it for files the server already hosts; link to them with BaseAnchor or BaseButton `component="a"`.',
    ],
    examples: {
      'Export CSV': () => (
        <BaseDownloadTrigger
          data={() => invoiceCsv}
          fileName="invoices-2026-12.csv"
          mimeType="text/csv"
        >
          {({ download, loading }) => (
            <BaseButton
              variant="default"
              leftSection={<IconDownload size={16} />}
              loading={loading}
              onClick={download}
            >
              Export invoices
            </BaseButton>
          )}
        </BaseDownloadTrigger>
      ),
    },
  },
  {
    name: 'BaseFileButton',
    category: 'Buttons and actions',
    summary:
      'Opens the file picker from any button, for a single upload action such as attaching a receipt or importing a statement.',
    do: [
      'Restrict `accept` to what the import reads (`application/pdf,image/*`, `.csv`).',
      'Show the chosen file name next to the button so the user knows it worked.',
    ],
    dont: [
      'Do not use it for drag-and-drop uploads or many files; use BaseDropzone or BaseFileInput.',
    ],
    examples: {
      'Attach receipt': () => {
        const [file, setFile] = useBaseInputState<File | null>(null);
        return (
          <BaseGroup gap="sm">
            <BaseFileButton onChange={setFile} accept="application/pdf,image/*">
              {(props) => (
                <BaseButton
                  {...props}
                  variant="default"
                  leftSection={<IconUpload size={16} />}
                >
                  Attach receipt
                </BaseButton>
              )}
            </BaseFileButton>
            <BaseText size="sm" c="dimmed">
              {file ? file.name : 'No file attached'}
            </BaseText>
          </BaseGroup>
        );
      },
    },
  },
  {
    name: 'BaseToggle',
    category: 'Buttons and actions',
    summary:
      'A button that stays pressed, for switching a view option on and off (show archived, overdue only) right where the data is.',
    do: [
      'Label it with the state it turns on ("Overdue only") and add a 16 px icon.',
      'Use `variant="light"` and `autoWidth` for text labels.',
    ],
    dont: ['Do not use it for settings saved to the account; use BaseSwitch.'],
    examples: {
      'Filter toggle': () => (
        <BaseToggle variant="light" autoWidth defaultActive>
          <BaseGroup gap="xs" wrap="nowrap" component="span">
            <IconFilter size={16} />
            Overdue only
          </BaseGroup>
        </BaseToggle>
      ),
    },
  },
  {
    name: 'BaseToolbar',
    category: 'Buttons and actions',
    summary:
      'A row of related controls with arrow-key navigation, toggle groups and dividers, for view and formatting controls above a list or editor.',
    do: [
      'Use `BaseToolbar.ToggleGroup type="single"` for mutually exclusive views and `BaseToolbar.Divider` between groups.',
      'Give icon-only items an `aria-label` and the toolbar itself an `aria-label`.',
    ],
    dont: [
      "Do not put the page's primary action in a toolbar; it belongs in TexoPageShell `actions`.",
    ],
    examples: {
      'View controls': () => (
        <BaseToolbar aria-label="Invoice view" withBorder size="sm">
          <BaseToolbar.ToggleGroup type="single" defaultValue="list">
            <BaseToolbar.ToggleItem value="list" aria-label="List view">
              <IconLayoutList size={16} />
            </BaseToolbar.ToggleItem>
            <BaseToolbar.ToggleItem value="grid" aria-label="Grid view">
              <IconLayoutGrid size={16} />
            </BaseToolbar.ToggleItem>
          </BaseToolbar.ToggleGroup>
          <BaseToolbar.Divider />
          <BaseToolbar.Toggle autoWidth>Overdue only</BaseToolbar.Toggle>
        </BaseToolbar>
      ),
    },
  },
  {
    name: 'BaseActionBar',
    category: 'Buttons and actions',
    summary:
      'A bar that appears at the bottom of the screen while rows are selected, for bulk actions on the selection.',
    do: [
      'Open it only while at least one item is selected, show the count, and clear the selection from its close button.',
      'Keep two or three actions with labels; destructive ones last.',
      'In a preview region use `withinPortal={false}` inside a box with `contain: paint` so it stays inside.',
    ],
    dont: [
      'Do not keep it open with nothing selected or use it for page-level actions.',
    ],
    examples: {
      'Bulk approve': () => {
        const [selected, setSelected] = useBaseInputState<string[]>([]);
        return (
          <BaseBox h={220} pos="relative" style={{ contain: 'paint' }}>
            <BaseCheckbox.Group
              value={selected}
              onChange={setSelected}
              label="Open invoices"
              description="Select invoices to approve"
            >
              <BaseStack gap="xs" mt="xs">
                {openInvoices.map((invoice) => (
                  <BaseCheckbox
                    key={invoice.id}
                    value={invoice.id}
                    label={`${invoice.id}, ${invoice.supplier}, ${invoice.amount}`}
                  />
                ))}
              </BaseStack>
            </BaseCheckbox.Group>
            <BaseActionBar
              opened={selected.length > 0}
              onClose={() => setSelected([])}
              withinPortal={false}
              position={{ bottom: 'xs', left: 0, right: 0 }}
              aria-label="Invoice actions"
            >
              <BaseText size="sm">{selected.length} selected</BaseText>
              <BaseActionBar.Divider />
              <BaseButton size="xs" variant="light">
                Approve
              </BaseButton>
              <BaseButton size="xs" variant="subtle" color="gray">
                Export
              </BaseButton>
              <BaseActionBar.CloseButton aria-label="Clear selection" />
            </BaseActionBar>
          </BaseBox>
        );
      },
    },
  },
]);
