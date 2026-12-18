import {
  IconArchive,
  IconCommand,
  IconDots,
  IconDownload,
  IconFileInvoice,
  IconFilter,
  IconInfoCircle,
  IconPencil,
  IconSearch,
  IconTrash,
  IconUpload,
  IconUsers,
} from '@tabler/icons-react';
import {
  BaseActionIcon,
  BaseAnchor,
  BaseBadge,
  BaseBox,
  BaseButton,
  BaseCheckbox,
  BaseDialog,
  BaseDrawer,
  BaseGroup,
  BaseHoverCard,
  BaseMenu,
  BaseModal,
  BaseOverlay,
  BasePopover,
  BaseSpotlight,
  BaseStack,
  BaseText,
  BaseTextInput,
  BaseTooltip,
  BaseTour,
  TexoCommandPalette,
  baseNotifications,
  createBaseSpotlight,
  useBaseDisclosure,
  useBaseId,
  type TexoPaletteItem,
} from '@texo/ui';

import { defineDocs } from './define';

// An own store, so this spotlight opens independently of any other one on the page.
const [actionSearch, actionSearchControls] = createBaseSpotlight();

const pageActions = [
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
    description: 'Download every order for the selected period as CSV',
    leftSection: <IconDownload size={18} />,
    onClick: () =>
      baseNotifications.show({ message: 'Preparing invoice-audit.csv' }),
  },
  {
    id: 'open-customer',
    label: 'Open customer Acme Supply',
    description: 'Orders, invoices and sales rep for Acme Supply',
    leftSection: <IconUsers size={18} />,
    onClick: () => baseNotifications.show({ message: 'Opening Acme Supply' }),
  },
];

const commands: TexoPaletteItem[] = [
  { id: 'upload', label: 'Upload invoice', group: 'Invoices', keys: 'mod+u' },
  {
    id: 'export',
    label: 'Export audit as CSV',
    group: 'Invoices',
    keys: 'mod+e',
  },
  { id: 'customers', label: 'Go to customers', group: 'Navigate', keys: 'g c' },
  { id: 'suppliers', label: 'Go to suppliers', group: 'Navigate', keys: 'g s' },
  { id: 'settings', label: 'Go to settings', group: 'Navigate' },
];

export default defineDocs([
  {
    name: 'BaseModal',
    category: 'Overlays',
    summary:
      'A centered dialog that blocks the page for one focused task: a short form, a review step or a choice the user must make now.',
    do: [
      'Open it from a button with `useBaseDisclosure`; it renders closed until then.',
      'Give it a `title` that names the task and end with one primary action on the right.',
      'For a plain "are you sure" confirmation, use `baseModals.openConfirmModal` instead of building one.',
    ],
    dont: [
      'Do not put long forms or tables in a modal; use a page or a `BaseDrawer`.',
      'Do not open a modal from inside another modal.',
    ],
    examples: {
      EditForm: () => {
        const [opened, { open, close }] = useBaseDisclosure(false);
        return (
          <>
            <BaseButton
              variant="default"
              leftSection={<IconPencil size={16} />}
              onClick={open}
            >
              Rename customer
            </BaseButton>
            <BaseModal
              opened={opened}
              onClose={close}
              title="Rename customer Acme Supply"
            >
              <BaseStack gap="md">
                <BaseTextInput
                  label="Display name"
                  defaultValue="Acme Supply West"
                  data-autofocus
                />
                <BaseGroup justify="flex-end" gap="sm">
                  <BaseButton variant="default" onClick={close}>
                    Cancel
                  </BaseButton>
                  <BaseButton onClick={close}>Save</BaseButton>
                </BaseGroup>
              </BaseStack>
            </BaseModal>
          </>
        );
      },
    },
  },
  {
    name: 'BaseDrawer',
    category: 'Overlays',
    summary:
      "A panel that slides in from the edge for secondary work next to the page: filters, a record's details, a longer edit form.",
    do: [
      'Use `position="right"` for details and filters; keep the page visible behind it.',
      'Put the apply or save action at the bottom of the drawer.',
    ],
    dont: ['Do not use a drawer for the main content of a page.'],
    examples: {
      Filters: () => {
        const [opened, { open, close }] = useBaseDisclosure(false);
        return (
          <>
            <BaseButton
              variant="default"
              leftSection={<IconFilter size={16} />}
              onClick={open}
            >
              Filters
            </BaseButton>
            <BaseDrawer
              opened={opened}
              onClose={close}
              position="right"
              title="Filter orders"
            >
              <BaseStack gap="md">
                <BaseStack gap="xs">
                  <BaseCheckbox label="Only overdue" defaultChecked />
                  <BaseCheckbox label="Include inactive customers" />
                </BaseStack>
                <BaseButton onClick={close}>Apply filters</BaseButton>
              </BaseStack>
            </BaseDrawer>
          </>
        );
      },
    },
  },
  {
    name: 'BaseDialog',
    category: 'Overlays',
    summary:
      'A small non-blocking box in the corner of the screen for a background task the user may want to act on, like an import that needs review.',
    do: [
      'Keep it to one sentence and at most one action.',
      'Use it only while the background task is relevant; close it when done.',
    ],
    dont: [
      'Do not use it for confirmations of finished actions; use `baseNotifications.show`.',
    ],
    examples: {
      ImportReview: () => {
        const [opened, { toggle, close }] = useBaseDisclosure(false);
        return (
          <>
            <BaseButton variant="default" onClick={toggle}>
              Show import status
            </BaseButton>
            <BaseDialog
              opened={opened}
              withCloseButton
              onClose={close}
              size="lg"
            >
              <BaseStack gap="sm">
                <BaseStack gap="2xs">
                  <BaseText fw={600}>3 invoices need review</BaseText>
                  <BaseText size="sm" c="dimmed">
                    Their totals do not match the payment records.
                  </BaseText>
                </BaseStack>
                <BaseButton size="xs" onClick={close}>
                  Review invoices
                </BaseButton>
              </BaseStack>
            </BaseDialog>
          </>
        );
      },
    },
  },
  {
    name: 'BaseMenu',
    category: 'Overlays',
    summary:
      'A dropdown list of actions behind one button, usually the row or page "more" menu.',
    do: [
      'Use a `BaseActionIcon` with `IconDots` and an `aria-label` as the target for row actions.',
      'Put destructive items last, after a `BaseMenu.Divider`, with `color="red"`.',
      'Give every item a 16px Tabler icon in `leftSection`, or none at all.',
    ],
    dont: ['Do not hide the primary action of a page in a menu.'],
    examples: {
      RowActions: () => (
        <BaseMenu position="bottom-end" width={200}>
          <BaseMenu.Target>
            <BaseActionIcon
              variant="subtle"
              color="gray"
              aria-label="Invoice actions"
            >
              <IconDots size={16} />
            </BaseActionIcon>
          </BaseMenu.Target>
          <BaseMenu.Dropdown>
            <BaseMenu.Item leftSection={<IconFileInvoice size={16} />}>
              Open invoice
            </BaseMenu.Item>
            <BaseMenu.Item leftSection={<IconDownload size={16} />}>
              Download PDF
            </BaseMenu.Item>
            <BaseMenu.Item leftSection={<IconArchive size={16} />}>
              Archive
            </BaseMenu.Item>
            <BaseMenu.Divider />
            <BaseMenu.Item color="red" leftSection={<IconTrash size={16} />}>
              Delete
            </BaseMenu.Item>
          </BaseMenu.Dropdown>
        </BaseMenu>
      ),
    },
  },
  {
    name: 'BasePopover',
    category: 'Overlays',
    summary:
      'A small floating panel anchored to a button for a quick setting or a short form that should not leave the page.',
    do: [
      'Use `withArrow` and `trapFocus` when it holds inputs.',
      'Keep it to one decision; larger edits belong in a drawer.',
    ],
    dont: [
      'Do not use a popover for read-only hints; use `BaseTooltip` or `BaseHoverCard`.',
    ],
    examples: {
      QuickSetting: () => (
        <BasePopover width={280} position="bottom-start" withArrow trapFocus>
          <BasePopover.Target>
            <BaseButton variant="default">Handling fee: $0.35/unit</BaseButton>
          </BasePopover.Target>
          <BasePopover.Dropdown>
            <BaseStack gap="sm">
              <BaseTextInput
                label="Handling fee per unit"
                description="Added to wholesale before invoicing"
                defaultValue="0.35"
              />
              <BaseButton size="xs">Save</BaseButton>
            </BaseStack>
          </BasePopover.Dropdown>
        </BasePopover>
      ),
    },
  },
  {
    name: 'BaseHoverCard',
    category: 'Overlays',
    summary:
      "A preview card that appears on hover over a link or name, showing a record's key facts without leaving the list.",
    do: [
      'Show three or four facts the user would otherwise click through for.',
      'Keep the trigger a real link so click still navigates.',
    ],
    dont: [
      'Do not put actions the user needs inside a hover card; touch users cannot reach them.',
    ],
    examples: {
      SupplierPreview: () => (
        <BaseHoverCard width={260} position="bottom-start" openDelay={200}>
          <BaseHoverCard.Target>
            <BaseAnchor href="#supplier-acme-supply">Acme Supply</BaseAnchor>
          </BaseHoverCard.Target>
          <BaseHoverCard.Dropdown>
            <BaseStack gap="xs">
              <BaseGroup justify="space-between">
                <BaseText fw={600}>Acme Supply</BaseText>
                <BaseBadge variant="light" color="red">
                  Overpriced
                </BaseBadge>
              </BaseGroup>
              <BaseText size="sm" c="dimmed">
                142 orders in the last 90 days, $6,120 outstanding.
              </BaseText>
            </BaseStack>
          </BaseHoverCard.Dropdown>
        </BaseHoverCard>
      ),
    },
  },
  {
    name: 'BaseTooltip',
    category: 'Overlays',
    summary:
      'A short label shown on hover or focus, mainly to name icon-only buttons or explain a column header.',
    do: [
      'Wrap every icon-only button in a tooltip with the action name.',
      'Keep the label under about eight words.',
    ],
    dont: [
      'Do not hide information the user needs to finish a task inside a tooltip.',
    ],
    examples: {
      IconButton: () => (
        <BaseGroup gap="xs">
          <BaseTooltip label="Download PDF">
            <BaseActionIcon
              variant="subtle"
              color="gray"
              aria-label="Download PDF"
            >
              <IconDownload size={16} />
            </BaseActionIcon>
          </BaseTooltip>
          <BaseTooltip label="Wholesale price plus $0.35/unit" withArrow>
            <BaseGroup gap="2xs">
              <BaseText size="sm">Contract price</BaseText>
              <IconInfoCircle size={16} aria-label="About contract price" />
            </BaseGroup>
          </BaseTooltip>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseOverlay',
    category: 'Overlays',
    summary:
      'A translucent layer over one block, used to dim or lock content (a plan-gated preview, a section being replaced).',
    do: [
      'Put it inside a `BaseBox` with `pos="relative"` and a fixed `h` so it covers only that block.',
      'Use the body color with `blur` so text on top stays readable in every theme.',
    ],
    dont: [
      'Do not use it as a page-wide loading screen; use `BaseLoadingOverlay` on the block that loads.',
    ],
    examples: {
      LockedPreview: () => (
        <BaseBox pos="relative" h={140}>
          <BaseStack gap="2xs" p="md">
            <BaseText fw={600}>Supplier price trends</BaseText>
            <BaseText size="sm" c="dimmed">
              Daily wholesale against what each supplier charged.
            </BaseText>
          </BaseStack>
          <BaseOverlay
            color="var(--mantine-color-body)"
            backgroundOpacity={0.85}
            blur={2}
            center
            radius="md"
          >
            <BaseButton size="xs">Upgrade to see trends</BaseButton>
          </BaseOverlay>
        </BaseBox>
      ),
    },
  },
  {
    name: 'BaseTour',
    category: 'Overlays',
    summary:
      'A guided walkthrough that highlights page controls one at a time, for a first-run introduction to a new screen.',
    do: [
      'Start it from a button or after first sign-in; `active` stays false until then.',
      'Target elements by a `data-tour` attribute (prefix it with `useBaseId` when the block can render twice).',
      'Keep it to three or four steps, each one sentence.',
    ],
    dont: ['Do not start a tour on every visit.'],
    examples: {
      FirstRun: () => {
        const id = useBaseId();
        const [active, { open, close }] = useBaseDisclosure(false);
        return (
          <BaseStack gap="sm" align="flex-start">
            <BaseGroup gap="xs">
              <BaseButton
                data-tour={`${id}-upload`}
                leftSection={<IconUpload size={16} />}
              >
                Upload invoice
              </BaseButton>
              <BaseButton
                data-tour={`${id}-export`}
                variant="default"
                leftSection={<IconDownload size={16} />}
              >
                Export
              </BaseButton>
            </BaseGroup>
            <BaseButton variant="subtle" onClick={open}>
              Show me around
            </BaseButton>
            <BaseTour active={active} onClose={close}>
              <BaseTour.Step
                target={`[data-tour="${id}-upload"]`}
                title="Upload invoices"
              >
                Every line item on an invoice is checked against its wholesale
                price.
              </BaseTour.Step>
              <BaseTour.Step
                target={`[data-tour="${id}-export"]`}
                title="Export the audit"
              >
                Download the results as CSV for your supplier conversations.
              </BaseTour.Step>
            </BaseTour>
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'BaseSpotlight',
    category: 'Overlays',
    summary:
      "A searchable action launcher (Cmd+K) listing the page's actions, rendered once per page and opened with `baseSpotlight.open()` or the shortcut; `createBaseSpotlight()` gives one its own store.",
    do: [
      'Give every action an `id`, a verb-first `label`, a one-line `description` and an 18px icon.',
      'Open it from a visible search button too, not only from the shortcut.',
      'For app-wide commands with key hints and groups, prefer `TexoCommandPalette`.',
    ],
    dont: ['Do not render more than one spotlight per page.'],
    examples: {
      PageActions: () => (
        <>
          <BaseButton
            variant="default"
            leftSection={<IconSearch size={16} />}
            onClick={actionSearchControls.open}
          >
            Search actions
          </BaseButton>
          <BaseSpotlight
            store={actionSearch}
            actions={pageActions}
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
    name: 'TexoCommandPalette',
    category: 'Overlays',
    summary:
      "The app's command palette: a fuzzy-searchable, grouped list of commands with their keyboard shortcuts, opened from a button or a hotkey.",
    do: [
      'Keep `opened` in `useBaseDisclosure` and pass `close` as `onClose`; it renders closed.',
      'Give commands a `group` ("Navigate", "Invoices") and `keys` in Mousetrap style (`mod+u`, `g t`).',
      'Handle the chosen command in `onRun`; the palette closes itself first.',
    ],
    dont: [
      'Do not list destructive commands without a confirmation in `onRun`.',
    ],
    examples: {
      Commands: () => {
        const [opened, { open, close }] = useBaseDisclosure(false);
        return (
          <>
            <BaseButton
              variant="default"
              leftSection={<IconCommand size={16} />}
              onClick={open}
            >
              Commands
            </BaseButton>
            <TexoCommandPalette
              items={commands}
              opened={opened}
              onClose={close}
              onRun={(item) =>
                baseNotifications.show({ message: `Running: ${item.label}` })
              }
              placeholder="Search commands"
            />
          </>
        );
      },
    },
  },
]);
