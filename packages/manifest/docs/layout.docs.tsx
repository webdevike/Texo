import {
  IconArrowUp,
  IconBuildingWarehouse,
  IconChevronDown,
  IconFileInvoice,
  IconLayoutDashboard,
  IconNotes,
  IconPackage,
  IconUsers,
} from '@tabler/icons-react';
import {
  BaseActionIcon,
  BaseAffix,
  BaseAppShell,
  BaseAspectRatio,
  BaseBadge,
  BaseBox,
  BaseButton,
  BaseCard,
  BaseCenter,
  BaseCloseButton,
  BaseCollapse,
  BaseContainer,
  BaseDivider,
  BaseFlex,
  BaseFloatingWindow,
  BaseGrid,
  BaseGroup,
  BaseNavLink,
  BasePaper,
  BaseScrollArea,
  BaseScroller,
  BaseSimpleGrid,
  BaseSpace,
  BaseSplitter,
  BaseStack,
  BaseText,
  BaseTitle,
  BaseTransition,
  TexoSection,
  formatTexoValue,
  useBaseDisclosure,
} from '@texo/ui';

import { defineDocs } from './define';

const orders = [
  {
    id: 'SO-101',
    rep: 'Maria Lopez',
    lane: 'Austin to Houston',
    status: 'Shipped',
  },
  {
    id: 'SO-103',
    rep: 'Dev Patel',
    lane: 'Phoenix warehouse',
    status: 'Packing',
  },
  {
    id: 'SO-105',
    rep: 'Sam Okafor',
    lane: 'Boise to Tulsa',
    status: 'Shipped',
  },
  {
    id: 'SO-107',
    rep: 'Lena Brandt',
    lane: 'Denver warehouse',
    status: 'Pending',
  },
];

const orderLog = [
  {
    date: 'Dec 14',
    order: 'SO-103',
    vendor: 'Acme Supply, Austin',
    units: 212.4,
  },
  {
    date: 'Dec 13',
    order: 'SO-101',
    vendor: 'Northwind Traders, Dallas',
    units: 180.0,
  },
  {
    date: 'Dec 12',
    order: 'SO-107',
    vendor: 'Summit Wholesale, Denver',
    units: 96.5,
  },
  {
    date: 'Dec 11',
    order: 'SO-103',
    vendor: 'Bayview Trading, Phoenix',
    units: 201.1,
  },
  {
    date: 'Dec 10',
    order: 'SO-105',
    vendor: 'Acme Supply, Tulsa',
    units: 150.3,
  },
  {
    date: 'Dec 9',
    order: 'SO-101',
    vendor: 'Northwind Traders, Austin',
    units: 174.8,
  },
  {
    date: 'Dec 8',
    order: 'SO-107',
    vendor: 'Summit Wholesale, Omaha',
    units: 88.2,
  },
  {
    date: 'Dec 7',
    order: 'SO-105',
    vendor: 'Acme Supply, Boise',
    units: 160.0,
  },
];

const suppliers = [
  'All suppliers',
  'Acme Supply',
  'Northwind Traders',
  'Summit Wholesale',
  'Bayview Trading',
  'Cedar Valley Supply',
  'Pinecrest Goods',
  'Midland Parts',
];

export default defineDocs([
  {
    name: 'BaseStack',
    category: 'Page and layout',
    summary:
      'A vertical flex column with one gap between children; the default way to lay out anything top to bottom.',
    do: [
      'Let `gap` encode grouping: `gap="2xs"` for a title and its description, `sm` or `md` between blocks, `lg` or `xl` between page sections.',
      'Nest stacks to make units: a tight inner stack per group inside a looser outer stack.',
    ],
    dont: [
      'Do not add `mt`/`mb` to each child to space them; set one `gap` on the stack.',
    ],
    examples: {
      'Title and description unit': () => (
        <BaseStack gap="md">
          <BaseStack gap="2xs">
            <BaseTitle order={4}>Order SO-103</BaseTitle>
            <BaseText size="sm" c="dimmed">
              Acme Supply, assigned to Dev Patel
            </BaseText>
          </BaseStack>
          <BaseText size="sm">
            Renewal due Jan 8, 2027 for 182,000 units.
          </BaseText>
          <BaseGroup gap="xs">
            <BaseButton size="xs">Schedule review</BaseButton>
            <BaseButton size="xs" variant="default">
              View history
            </BaseButton>
          </BaseGroup>
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseGroup',
    category: 'Page and layout',
    summary:
      'A horizontal flex row with a gap, for buttons, badges, a label next to a value, or a title with actions on the right.',
    do: [
      'Use `justify="space-between"` for a title on the left and actions on the right.',
      'Set `wrap="nowrap"` when one child must truncate instead of wrapping, and give that child `flex={1}` and `truncate`.',
      'Keep `gap="xs"` between buttons and `gap="sm"` between unrelated items.',
    ],
    dont: ['Do not use it for a grid of equal tiles; use BaseSimpleGrid.'],
    examples: {
      'Row with actions': () => (
        <BaseGroup justify="space-between" wrap="nowrap">
          <BaseGroup gap="sm" wrap="nowrap">
            <IconPackage size={18} />
            <BaseText fw={600}>SO-105, Boise to Tulsa</BaseText>
          </BaseGroup>
          <BaseBadge variant="light" color="teal">
            Shipped
          </BaseBadge>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseFlex',
    category: 'Page and layout',
    summary:
      'A flex container with every flexbox option, including responsive direction, for layouts BaseStack and BaseGroup cannot express.',
    do: [
      'Reach for it when the direction changes by breakpoint: `direction={{ base: "column", sm: "row" }}`.',
      'Use token gaps (`gap="md"`) and give the growing child `flex={1}`.',
    ],
    dont: [
      'Do not use it for a plain column or row; BaseStack and BaseGroup read more clearly.',
    ],
    examples: {
      'Responsive direction': () => (
        <BaseFlex
          direction={{ base: 'column', sm: 'row' }}
          gap="md"
          align={{ base: 'stretch', sm: 'center' }}
        >
          <BaseStack gap="2xs" flex={1}>
            <BaseText fw={600}>Invoice INV-2041</BaseText>
            <BaseText size="sm" c="dimmed">
              Bayview Trading, due Dec 30, 2026
            </BaseText>
          </BaseStack>
          <BaseButton variant="default">Mark as paid</BaseButton>
        </BaseFlex>
      ),
    },
  },
  {
    name: 'BaseSimpleGrid',
    category: 'Page and layout',
    summary:
      'Equal-width columns that wrap by breakpoint, for tiles, form fields side by side, or a section next to a section.',
    do: [
      'Make it responsive: `cols={{ base: 1, sm: 2, lg: 3 }}`.',
      'Put flat content or one TexoSection per cell; let `spacing` and `verticalSpacing` set the gaps.',
    ],
    dont: [
      'Do not fill it with shadowed BaseCards to show stats; use TexoKpiRow.',
    ],
    layout: 'block',
    examples: {
      'Two sections side by side': () => (
        <BaseSimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          <TexoSection
            title="Orders in transit"
            description="Live from fulfillment"
          >
            <BaseText size="sm">
              SO-101 and SO-105 are shipping; SO-103 is packing in Phoenix.
            </BaseText>
          </TexoSection>
          <TexoSection
            title="Open invoices"
            description="Due in the next 14 days"
          >
            <BaseText size="sm">
              4 invoices, {formatTexoValue(12840, 'currency')} total.
            </BaseText>
          </TexoSection>
        </BaseSimpleGrid>
      ),
    },
  },
  {
    name: 'BaseGrid',
    category: 'Page and layout',
    summary:
      'A 12-column grid with spans per breakpoint, for unequal columns such as a wide main area next to a narrow side panel.',
    do: [
      'Use `BaseGrid.Col span={{ base: 12, md: 8 }}` so columns stack on small screens.',
      'Set the gap with a token: `gap="md"`.',
    ],
    dont: ['Do not use it for equal columns; BaseSimpleGrid is shorter.'],
    layout: 'block',
    examples: {
      'Main and side': () => (
        <BaseGrid gap="md">
          <BaseGrid.Col span={{ base: 12, md: 8 }}>
            <TexoSection
              title="Order volume"
              description="December 2026, all regions"
            >
              <BaseText size="sm">
                {formatTexoValue(18240, 'currency')} across 48,210 units.
              </BaseText>
            </TexoSection>
          </BaseGrid.Col>
          <BaseGrid.Col span={{ base: 12, md: 4 }}>
            <TexoSection title="Top supplier">
              <BaseText size="sm">Acme Supply, 41% of units</BaseText>
            </TexoSection>
          </BaseGrid.Col>
        </BaseGrid>
      ),
    },
  },
  {
    name: 'BaseContainer',
    category: 'Page and layout',
    summary:
      'Centers content with a max width, for reading-width pages like settings, forms and long text.',
    do: [
      'Use `size="sm"` for forms and settings pages, `size="md"` or `"lg"` for content pages.',
      'Use `fluid` only when the page should span the full width.',
    ],
    dont: ['Do not nest containers.'],
    layout: 'block',
    examples: {
      'Settings width': () => (
        <BaseContainer size="xs" px={0}>
          <BaseStack gap="2xs">
            <BaseTitle order={4}>Billing contact</BaseTitle>
            <BaseText size="sm" c="dimmed">
              Invoices and payment receipts go to ap@northvalleysupply.com.
            </BaseText>
          </BaseStack>
        </BaseContainer>
      ),
    },
  },
  {
    name: 'BaseCenter',
    category: 'Page and layout',
    summary:
      'Centers its child horizontally and vertically, for an icon in a fixed box or a lone message in an empty area.',
    do: [
      'Give it a height (`h={120}`) when centering vertically.',
      'Use `inline` to center an icon next to text inside a link or button.',
    ],
    dont: ['Do not build empty states from it; use TexoEmptyState.'],
    examples: {
      'Icon tile': () => (
        <BaseGroup gap="sm">
          <BaseCenter
            w={40}
            h={40}
            bg="var(--mantine-color-primary-light)"
            style={{ borderRadius: 'var(--mantine-radius-md)' }}
          >
            <IconBuildingWarehouse size={18} />
          </BaseCenter>
          <BaseStack gap="2xs">
            <BaseText fw={600} size="sm">
              Acme Supply, Austin
            </BaseText>
            <BaseText size="xs" c="dimmed">
              Last order Dec 14, 2026
            </BaseText>
          </BaseStack>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseBox',
    category: 'Page and layout',
    summary:
      'A plain element that takes every Mantine style prop, for the rare wrapper no other layout component fits (a sized or positioned container).',
    do: [
      'Use it for a fixed-size or relatively positioned wrapper: `<BaseBox h={200} pos="relative">`.',
      'Use style props with tokens (`p="md"`, `bg="var(--mantine-color-default-hover)"`) instead of `style`.',
    ],
    dont: [
      'Do not use it where BaseStack or BaseGroup would lay out the children.',
    ],
    examples: {
      'Positioned wrapper': () => (
        <BaseBox
          pos="relative"
          p="md"
          bg="var(--mantine-color-default-hover)"
          style={{ borderRadius: 'var(--mantine-radius-md)' }}
        >
          <BaseText size="sm">
            Shipment map for SO-105 loads here once the carrier checks in.
          </BaseText>
        </BaseBox>
      ),
    },
  },
  {
    name: 'BaseSpace',
    category: 'Page and layout',
    summary:
      'An empty spacer of a token height or width, for the rare gap that a parent `gap` cannot express.',
    do: [
      'Prefer `gap` on the parent BaseStack or BaseGroup; use BaseSpace only between inline or legacy content.',
      'Use tokens: `h="md"`, `w="sm"`.',
    ],
    dont: ['Do not chain several spacers to push content around.'],
    examples: {
      Default: () => (
        <BaseBox>
          <BaseText size="sm">
            Payment card ending 4417 was declined by Acme Supply, Austin.
          </BaseText>
          <BaseSpace h="sm" />
          <BaseText size="sm" c="dimmed">
            The customer paid with a backup card. No action needed.
          </BaseText>
        </BaseBox>
      ),
    },
  },
  {
    name: 'BaseDivider',
    category: 'Page and layout',
    summary:
      'A hairline between groups of content inside one surface, optionally labeled.',
    do: [
      'Use it to separate groups inside a section instead of adding another card.',
      'Use `label` to name the next group in a long form or list.',
    ],
    dont: [
      'Do not put a divider between every row of a list that already has spacing.',
    ],
    examples: {
      'Between groups': () => (
        <BaseStack gap="sm">
          <BaseGroup justify="space-between">
            <BaseText size="sm">Subtotal</BaseText>
            <BaseText size="sm">{formatTexoValue(1240, 'currency')}</BaseText>
          </BaseGroup>
          <BaseGroup justify="space-between">
            <BaseText size="sm">Shipping surcharge</BaseText>
            <BaseText size="sm">{formatTexoValue(86.4, 'currency')}</BaseText>
          </BaseGroup>
          <BaseDivider />
          <BaseGroup justify="space-between">
            <BaseText fw={600}>Total due</BaseText>
            <BaseText fw={600}>{formatTexoValue(1326.4, 'currency')}</BaseText>
          </BaseGroup>
        </BaseStack>
      ),
      Labeled: () => (
        <BaseDivider label="Archived invoices" labelPosition="left" />
      ),
    },
  },
  {
    name: 'BasePaper',
    category: 'Page and layout',
    summary:
      'A raw surface (background, radius, and a border or a shadow) for custom blocks no Texo component covers.',
    do: [
      'Reach for TexoSection first (a titled block) and TexoKpiRow for numbers; use BasePaper only when neither fits.',
      'Give it a border OR a shadow, never both: `withBorder` for page blocks, `shadow` only for something that floats above the page.',
      'Keep one surface per block and separate rows inside it with BaseDivider.',
    ],
    dont: [
      'Do not stack shadowed papers into card soup; a list of records is one surface with dividers, or a TexoTableView.',
      'Do not nest a paper inside a TexoSection or another paper.',
    ],
    examples: {
      'Bordered block': () => (
        <BasePaper withBorder radius="md" p="md">
          <BaseStack gap="2xs">
            <BaseText fw={600}>Next payment run</BaseText>
            <BaseText size="sm" c="dimmed">
              Dec 20, 2026, 6 invoices, {formatTexoValue(9420, 'currency')}
            </BaseText>
          </BaseStack>
        </BasePaper>
      ),
    },
  },
  {
    name: 'BaseCard',
    category: 'Page and layout',
    summary:
      'A surface with full-bleed sections, for one self-contained object (a record preview, a plan, a file) when TexoSection does not fit.',
    do: [
      'Prefer TexoSection for page blocks and TexoKpiRow for headline numbers; use a card for a single object with an image or footer.',
      'Use `withBorder` and no `shadow`: a surface has a border or a shadow, never both.',
      'Use `BaseCard.Section` with `withBorder` for a header or footer strip that reaches the edges.',
    ],
    dont: [
      'Do not build stat tiles or record lists from stacks of shadowed cards (card soup); use TexoKpiRow or a TexoTableView.',
      'Do not put cards inside a TexoSection or other cards.',
    ],
    examples: {
      'Record preview': () => (
        <BaseCard withBorder radius="md" padding="md" maw={360}>
          <BaseStack gap="sm">
            <BaseGroup justify="space-between" wrap="nowrap">
              <BaseStack gap="2xs">
                <BaseText fw={600}>SO-103, Acme Supply</BaseText>
                <BaseText size="sm" c="dimmed">
                  Rep Dev Patel, Phoenix warehouse
                </BaseText>
              </BaseStack>
              <BaseBadge variant="light" color="yellow">
                Loading
              </BaseBadge>
            </BaseGroup>
          </BaseStack>
          <BaseCard.Section withBorder inheritPadding py="xs" mt="md">
            <BaseGroup justify="space-between">
              <BaseText size="sm" c="dimmed">
                Shipping this month
              </BaseText>
              <BaseText size="sm" fw={600}>
                {formatTexoValue(1840, 'currency')}
              </BaseText>
            </BaseGroup>
          </BaseCard.Section>
        </BaseCard>
      ),
    },
  },
  {
    name: 'BaseAspectRatio',
    category: 'Page and layout',
    summary:
      'Keeps its child at a fixed width-to-height ratio, for images, maps and video embeds that must not jump while loading.',
    do: [
      'Set `ratio` as a fraction (`16 / 9`, `4 / 3`, `1`).',
      'Constrain the width with `maw` or the parent; the height follows.',
    ],
    examples: {
      'Map placeholder': () => (
        <BaseAspectRatio ratio={16 / 9} maw={360}>
          <BaseCenter
            bg="var(--mantine-color-default-hover)"
            style={{ borderRadius: 'var(--mantine-radius-md)' }}
          >
            <BaseText size="sm" c="dimmed">
              Shipment map, Austin to Houston
            </BaseText>
          </BaseCenter>
        </BaseAspectRatio>
      ),
    },
  },
  {
    name: 'BaseScrollArea',
    category: 'Page and layout',
    summary:
      'A fixed-height region with themed scrollbars, for a long list inside a panel, popover or side column.',
    do: [
      'Give it a fixed `h` (or use `BaseScrollArea.Autosize` with `mah`) so the rest of the page stays put.',
      'Use `type="auto"` so the scrollbar only shows when content overflows.',
    ],
    dont: ['Do not wrap the whole page in it; the page scrolls on its own.'],
    examples: {
      'Order log': () => (
        <BaseScrollArea h={180} type="auto" offsetScrollbars>
          <BaseStack gap="xs">
            {orderLog.map((row) => (
              <BaseGroup
                key={`${row.date}-${row.order}`}
                justify="space-between"
                wrap="nowrap"
              >
                <BaseStack gap="2xs">
                  <BaseText size="sm" fw={500}>
                    {row.vendor}
                  </BaseText>
                  <BaseText size="xs" c="dimmed">
                    {row.date}, {row.order}
                  </BaseText>
                </BaseStack>
                <BaseText size="sm">
                  {formatTexoValue(row.units, 'number', { digits: 1 })} units
                </BaseText>
              </BaseGroup>
            ))}
          </BaseStack>
        </BaseScrollArea>
      ),
    },
  },
  {
    name: 'BaseScroller',
    category: 'Page and layout',
    summary:
      'A single horizontal row that scrolls with arrow controls, for a long strip of filter chips, tabs or tags that must stay on one line.',
    do: [
      'Use it for chips or buttons that would otherwise wrap into several lines.',
      'Keep items the same height and size `xs` or `sm`.',
    ],
    dont: [
      'Do not hide important actions in it; anything off screen is easy to miss.',
    ],
    examples: {
      'Supplier filter strip': () => (
        <BaseScroller maw={360}>
          <BaseGroup gap="xs" wrap="nowrap">
            {suppliers.map((name, index) => (
              <BaseButton
                key={name}
                size="xs"
                variant={index === 0 ? 'light' : 'default'}
              >
                {name}
              </BaseButton>
            ))}
          </BaseGroup>
        </BaseScroller>
      ),
    },
  },
  {
    name: 'BaseSplitter',
    category: 'Page and layout',
    summary:
      'Resizable panes separated by draggable handles, for a list next to a detail view or an editor next to a preview.',
    do: [
      'Give the splitter a fixed `h` and each `BaseSplitter.Pane` a `defaultSize` plus `min` so a pane never collapses to nothing.',
      'For a plain list and detail page, try TexoListDetail first.',
    ],
    layout: 'block',
    examples: {
      'Orders and detail': () => (
        <BaseSplitter h={200}>
          <BaseSplitter.Pane defaultSize="40%" min="25%">
            <BaseStack gap="xs" p="sm">
              {orders.map((order) => (
                <BaseText key={order.id} size="sm">
                  {order.id}, {order.rep}
                </BaseText>
              ))}
            </BaseStack>
          </BaseSplitter.Pane>
          <BaseSplitter.Pane defaultSize="60%" min="30%">
            <BaseStack gap="2xs" p="sm">
              <BaseText fw={600}>SO-101, Maria Lopez</BaseText>
              <BaseText size="sm" c="dimmed">
                Shipped, Austin to Houston. ETA 3:40 PM.
              </BaseText>
            </BaseStack>
          </BaseSplitter.Pane>
        </BaseSplitter>
      ),
    },
  },
  {
    name: 'BaseCollapse',
    category: 'Page and layout',
    summary:
      'Animates content open and closed by height, for optional details, advanced filters or a "show more" block.',
    do: [
      'Drive `expanded` from `useBaseDisclosure` and label the toggle with what it reveals.',
      'Rotate a chevron icon on the toggle so the state is visible.',
    ],
    dont: ['Do not hide the main answer of the page in a collapse.'],
    examples: {
      'Show details': () => {
        const [opened, { toggle }] = useBaseDisclosure(false);
        return (
          <BaseStack gap="xs">
            <BaseGroup justify="space-between">
              <BaseText fw={600}>INV-2041, Bayview Trading</BaseText>
              <BaseButton
                size="xs"
                variant="subtle"
                onClick={toggle}
                rightSection={
                  <IconChevronDown
                    size={16}
                    style={{ transform: opened ? 'rotate(180deg)' : undefined }}
                  />
                }
              >
                {opened ? 'Hide line items' : 'Show line items'}
              </BaseButton>
            </BaseGroup>
            <BaseCollapse expanded={opened}>
              <BaseStack gap="2xs">
                <BaseText size="sm">Pallet wrap, 201 units at $4.12</BaseText>
                <BaseText size="sm">Shipping surcharge, $18.00</BaseText>
              </BaseStack>
            </BaseCollapse>
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'BaseTransition',
    category: 'Page and layout',
    summary:
      'Mounts and unmounts its child with a theme transition (fade, pop, slide), for custom elements that appear on demand.',
    do: [
      'Pass `mounted` from state and spread the given `styles` onto the child.',
      'Keep transitions short (`duration={150}`) and use `fade` or `pop` for quiet motion.',
    ],
    dont: [
      'Do not animate content that is always visible, or chain several transitions on one view.',
    ],
    examples: {
      'Saved notice': () => {
        const [shown, { toggle }] = useBaseDisclosure(false);
        return (
          <BaseGroup gap="sm">
            <BaseButton size="xs" variant="default" onClick={toggle}>
              {shown ? 'Hide status' : 'Save order'}
            </BaseButton>
            <BaseTransition mounted={shown} transition="fade" duration={150}>
              {(styles) => (
                <BaseText size="sm" c="teal" style={styles}>
                  Order saved for SO-105
                </BaseText>
              )}
            </BaseTransition>
          </BaseGroup>
        );
      },
    },
  },
  {
    name: 'BaseAffix',
    category: 'Page and layout',
    summary:
      'Pins an element to a corner of the viewport, for a "back to top" button or a persistent help trigger on long pages.',
    do: [
      'Use one affix per page at most, with a small control such as an action icon.',
      'Use `withinPortal={false}` inside a container that sets `contain: paint` when it must stay inside a region (previews, embedded panels).',
    ],
    dont: ['Do not pin primary actions or forms; put them in the page header.'],
    examples: {
      'Back to top, contained': () => (
        <BaseBox h={160} pos="relative" style={{ contain: 'paint' }}>
          <BaseText size="sm" c="dimmed">
            Order audit, 214 orders this quarter.
          </BaseText>
          <BaseAffix
            withinPortal={false}
            position={{ bottom: 'md', right: 'md' }}
          >
            <BaseActionIcon
              variant="default"
              size="lg"
              aria-label="Back to top"
            >
              <IconArrowUp size={16} />
            </BaseActionIcon>
          </BaseAffix>
        </BaseBox>
      ),
    },
  },
  {
    name: 'BaseFloatingWindow',
    category: 'Page and layout',
    summary:
      'A draggable panel that floats above the page, for notes or a live view the user keeps open while working elsewhere.',
    do: [
      'Open it from a button and give it a close control; render nothing while closed.',
      'Use `withBorder` and no shadow, and keep it small (`w={260}`).',
      'Inside a preview region use `withinPortal={false}` in a container with `contain: paint` so it stays inside.',
    ],
    dont: [
      'Do not use it for confirmations or forms that block work; use BaseModal.',
    ],
    examples: {
      'Fulfillment notes': () => {
        const [opened, { open, close }] = useBaseDisclosure(false);
        return (
          <BaseBox h={220} pos="relative" style={{ contain: 'paint' }}>
            <BaseButton
              size="xs"
              variant="default"
              leftSection={<IconNotes size={16} />}
              onClick={open}
            >
              Open fulfillment notes
            </BaseButton>
            {opened && (
              <BaseFloatingWindow
                withinPortal={false}
                initialPosition={{ top: 48, left: 0 }}
                w={260}
                p="sm"
                withBorder
                radius="md"
              >
                <BaseStack gap="xs">
                  <BaseGroup justify="space-between" wrap="nowrap">
                    <BaseText fw={600} size="sm">
                      Fulfillment notes
                    </BaseText>
                    <BaseCloseButton
                      size="sm"
                      aria-label="Close notes"
                      onClick={close}
                    />
                  </BaseGroup>
                  <BaseText size="sm">
                    SO-103 leaves Phoenix at 2 PM. Call the dock before arrival.
                  </BaseText>
                </BaseStack>
              </BaseFloatingWindow>
            )}
          </BaseBox>
        );
      },
    },
  },
  {
    name: 'BaseAppShell',
    category: 'Page and layout',
    summary:
      'The frame of an app: header, side navigation and main area; use it once at the app root, usually via the app template.',
    do: [
      'Configure sizes on the shell (`header={{ height: 48 }}`, `navbar={{ width: 200, breakpoint: "sm" }}`) and put content in `BaseAppShell.Main`.',
      'Use `mode="static"` inside a fixed-height `BaseBox` for previews or embedded frames so it does not cover the viewport.',
      'Start each page inside Main with TexoPageShell.',
    ],
    dont: ['Do not render a second app shell inside a page.'],
    layout: 'block',
    examples: {
      'Contained preview': () => (
        <BaseBox h={260} pos="relative" style={{ contain: 'paint' }}>
          <BaseAppShell
            mode="static"
            header={{ height: 48 }}
            navbar={{ width: 180, breakpoint: 'xs' }}
            padding="md"
          >
            <BaseAppShell.Header px="md">
              <BaseGroup h="100%" gap="xs">
                <IconPackage size={18} />
                <BaseText fw={600}>North Valley Supply</BaseText>
              </BaseGroup>
            </BaseAppShell.Header>
            <BaseAppShell.Navbar p="xs">
              <BaseNavLink
                label="Dashboard"
                leftSection={<IconLayoutDashboard size={16} />}
                active
              />
              <BaseNavLink
                label="Orders"
                leftSection={<IconPackage size={16} />}
              />
              <BaseNavLink
                label="Invoices"
                leftSection={<IconFileInvoice size={16} />}
              />
              <BaseNavLink
                label="Customers"
                leftSection={<IconUsers size={16} />}
              />
            </BaseAppShell.Navbar>
            <BaseAppShell.Main>
              <BaseStack gap="2xs">
                <BaseTitle order={4}>Dashboard</BaseTitle>
                <BaseText size="sm" c="dimmed">
                  12 orders, 3 shipping right now.
                </BaseText>
              </BaseStack>
            </BaseAppShell.Main>
          </BaseAppShell>
        </BaseBox>
      ),
    },
  },
]);
