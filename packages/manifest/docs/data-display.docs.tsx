import {
  IconBell,
  IconBuildingWarehouse,
  IconCheck,
  IconChevronDown,
  IconChevronRight,
  IconFileInvoice,
  IconFolder,
  IconPackage,
  IconReceipt,
} from '@tabler/icons-react';
import {
  BaseAccordion,
  BaseActionIcon,
  BaseAvatar,
  BaseBackgroundImage,
  BaseBadge,
  BaseBox,
  BaseButton,
  BaseCarousel,
  BaseDataList,
  BaseGroup,
  BaseImage,
  BaseIndicator,
  BaseOverflowList,
  BasePaper,
  BasePersona,
  BaseRollingNumber,
  BaseStack,
  BaseStat,
  BaseTable,
  BaseText,
  BaseThemeIcon,
  BaseTimeline,
  BaseTree,
  formatTexoValue,
  useBaseCounter,
  useBaseTree,
} from '@texo/ui';

import { defineDocs } from './define';

/** A plain placeholder silhouette with no fill colors, so it draws in black at low opacity on any theme. */
const productPhoto =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 180'%3E%3Crect width='320' height='180' fill-opacity='0.06'/%3E%3Crect x='60' y='62' width='130' height='64' rx='6' fill-opacity='0.45'/%3E%3Cpath d='M190 82h38l28 26v18h-66z' fill-opacity='0.6'/%3E%3Ccircle cx='96' cy='132' r='14' fill-opacity='0.8'/%3E%3Ccircle cx='226' cy='132' r='14' fill-opacity='0.8'/%3E%3C/svg%3E";

const warehousePattern =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='20' height='20' fill-opacity='0.05'/%3E%3Crect x='20' y='20' width='20' height='20' fill-opacity='0.05'/%3E%3C/svg%3E";

const assignedSkus = [
  'SK-01',
  'SK-03',
  'SK-05',
  'SK-07',
  'SK-09',
  'SK-11',
  'SK-12',
  'SK-14',
  'SK-15',
];

const productSpecs = [
  { sku: 'SK-01', product: 'Steel Shelving Unit', year: 2022, margin: 7.4 },
  { sku: 'SK-03', product: 'Packing Tape Case', year: 2021, margin: 6.9 },
  { sku: 'SK-05', product: 'Pallet Wrap Roll', year: 2023, margin: 7.8 },
  { sku: 'SK-07', product: 'Corrugated Box Set', year: 2020, margin: 6.4 },
];

const warehouseTree = [
  {
    value: 'north',
    label: 'North warehouse',
    children: [
      { value: 'north/sk-01', label: 'SK-01 Steel Shelving Unit' },
      { value: 'north/sk-03', label: 'SK-03 Packing Tape Case' },
    ],
  },
  {
    value: 'south',
    label: 'South warehouse',
    children: [
      { value: 'south/sk-05', label: 'SK-05 Pallet Wrap Roll' },
      { value: 'south/sk-07', label: 'SK-07 Corrugated Box Set' },
    ],
  },
];

const shipmentSlides = [
  {
    shipment: 'Shipment 12, Harbor run',
    rep: 'Dana Ortiz',
    stops: 14,
    eta: '2:40 pm',
  },
  {
    shipment: 'Shipment 7, North loop',
    rep: 'Marcus Lee',
    stops: 9,
    eta: '1:15 pm',
  },
  {
    shipment: 'Shipment 3, Airport freight',
    rep: 'Priya Shah',
    stops: 6,
    eta: '4:05 pm',
  },
];

export default defineDocs([
  {
    name: 'BaseAccordion',
    category: 'Data display',
    summary:
      'Collapsible sections that hide secondary detail (policies, line items, notes) until the user asks for it.',
    do: [
      'Put the most-used item first and open it with `defaultValue`.',
      'Keep the default variant (hairline dividers); one surface around the whole list is enough.',
    ],
    dont: [
      'Do not hide the main content of a page in an accordion; only optional detail.',
      'Do not use `variant="separated"` inside a section; it becomes a stack of cards.',
    ],
    examples: {
      'Order policy': () => (
        <BaseAccordion defaultValue="limits">
          <BaseAccordion.Item value="limits">
            <BaseAccordion.Control icon={<IconReceipt size={18} />}>
              Daily order limits
            </BaseAccordion.Control>
            <BaseAccordion.Panel>
              Each account allows up to 250 units and two orders per day. Larger
              orders need a manager override.
            </BaseAccordion.Panel>
          </BaseAccordion.Item>
          <BaseAccordion.Item value="suppliers">
            <BaseAccordion.Control icon={<IconPackage size={18} />}>
              Approved suppliers
            </BaseAccordion.Control>
            <BaseAccordion.Panel>
              Acme Supply, Northwind Traders and Bluewater Goods. Orders placed
              anywhere else are flagged for review.
            </BaseAccordion.Panel>
          </BaseAccordion.Item>
          <BaseAccordion.Item value="receipts">
            <BaseAccordion.Control icon={<IconFileInvoice size={18} />}>
              Receipts
            </BaseAccordion.Control>
            <BaseAccordion.Panel>
              Sales reps upload a receipt photo within 24 hours of every order.
            </BaseAccordion.Panel>
          </BaseAccordion.Item>
        </BaseAccordion>
      ),
    },
  },
  {
    name: 'BaseAvatar',
    category: 'Data display',
    summary:
      'A round initials badge for a person (sales rep, owner, assignee), alone or grouped to show who is involved.',
    do: [
      'Pass `name` with `color="initials"` so initials and a stable color come from the name.',
      'Group several with `BaseAvatar.Group` and end with a "+N" avatar instead of showing everyone.',
    ],
    dont: [
      'Do not load photos from third-party URLs; use initials or your own API-served images.',
    ],
    examples: {
      'Assigned reps': () => (
        <BaseGroup gap="md">
          <BaseAvatar.Group>
            <BaseAvatar name="Dana Ortiz" color="initials" />
            <BaseAvatar name="Marcus Lee" color="initials" />
            <BaseAvatar name="Priya Shah" color="initials" />
            <BaseAvatar>+4</BaseAvatar>
          </BaseAvatar.Group>
          <BaseText size="sm" c="dimmed">
            7 reps on Shipment 12
          </BaseText>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseBackgroundImage',
    category: 'Data display',
    summary:
      'A box with a cover background image, for a rare banner (warehouse header, empty-state art) that holds a small panel of text.',
    do: [
      'Put text on a solid surface (`BasePaper withBorder`) inside the image, never directly on the image.',
      'Serve images from your own app; third-party image URLs are blocked.',
    ],
    dont: [
      'Do not use it for decoration on data pages; every element must earn its place.',
    ],
    examples: {
      'Warehouse banner': () => (
        <BaseBackgroundImage src={warehousePattern} radius="md" p="md" h={140}>
          <BasePaper withBorder p="sm" maw={240}>
            <BaseStack gap="2xs">
              <BaseText fw={600}>North warehouse</BaseText>
              <BaseText size="sm" c="dimmed">
                12 SKUs, 3 docks, open 5am to 9pm
              </BaseText>
            </BaseStack>
          </BasePaper>
        </BaseBackgroundImage>
      ),
    },
  },
  {
    name: 'BaseBadge',
    category: 'Data display',
    summary:
      'A short label for a status or category (Paid, Overdue, On hold) next to a record.',
    do: [
      'Use `variant="light"` for statuses: teal or green for good, red for bad, yellow or orange for attention, gray for neutral.',
      'Keep the text to one or two words and the same wording everywhere for the same status.',
    ],
    dont: [
      'Do not use `variant="filled"` red for a warning; filled badges shout and pull focus from the data.',
      'Do not use a badge as a button.',
    ],
    examples: {
      'Invoice statuses': () => (
        <BaseGroup gap="xs">
          <BaseBadge variant="light" color="teal">
            Paid
          </BaseBadge>
          <BaseBadge variant="light" color="yellow">
            Due soon
          </BaseBadge>
          <BaseBadge variant="light" color="red">
            Overdue
          </BaseBadge>
          <BaseBadge variant="light" color="gray">
            Draft
          </BaseBadge>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseDataList',
    category: 'Data display',
    summary:
      'Label and value pairs for the fields of one record (a product, an invoice) in a detail panel.',
    do: [
      'Format values (`formatTexoValue`) and show "-" for missing ones.',
      'Use `withDivider` for longer lists and `orientation="vertical"` in narrow panels.',
    ],
    dont: ['Do not use it for many records; use `TexoTableView`.'],
    examples: {
      'Product details': () => (
        <BaseDataList withDivider>
          <BaseDataList.Item>
            <BaseDataList.ItemLabel>Product</BaseDataList.ItemLabel>
            <BaseDataList.ItemValue>
              SK-03 Packing Tape Case
            </BaseDataList.ItemValue>
          </BaseDataList.Item>
          <BaseDataList.Item>
            <BaseDataList.ItemLabel>Warehouse</BaseDataList.ItemLabel>
            <BaseDataList.ItemValue>North warehouse</BaseDataList.ItemValue>
          </BaseDataList.Item>
          <BaseDataList.Item>
            <BaseDataList.ItemLabel>Last order</BaseDataList.ItemLabel>
            <BaseDataList.ItemValue>
              {formatTexoValue('2026-12-14', 'date')}
            </BaseDataList.ItemValue>
          </BaseDataList.Item>
          <BaseDataList.Item>
            <BaseDataList.ItemLabel>Refunds, 90 days</BaseDataList.ItemLabel>
            <BaseDataList.ItemValue>
              {formatTexoValue(1184.2, 'currency')}
            </BaseDataList.ItemValue>
          </BaseDataList.Item>
        </BaseDataList>
      ),
    },
  },
  {
    name: 'BaseImage',
    category: 'Data display',
    summary:
      'A responsive image with theme radius and object fit, for record photos such as a product or a receipt.',
    do: [
      'Set a fixed `h` with `fit="cover"` (or `fit="contain"` for receipts) so the layout does not jump while loading.',
      'Serve images from your app; third-party image URLs are blocked, so a `data:` URL or your API path is the source.',
    ],
    dont: ['Do not use images as decoration on data pages.'],
    examples: {
      'Product photo': () => (
        <BaseStack gap="xs" maw={320}>
          <BaseImage
            src={productPhoto}
            alt="Side view of product SK-03"
            h={160}
            radius="md"
            fit="cover"
          />
          <BaseText size="sm" c="dimmed">
            SK-03, photographed at intake on Dec 2, 2026
          </BaseText>
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseIndicator',
    category: 'Data display',
    summary:
      'A small dot or count pinned to the corner of an icon button or avatar, for unread alerts or online status.',
    do: [
      'Set `inline` around buttons and avatars so the dot sits on their corner, not on the edge of the row.',
      'Show a count with `label` and `size={16}`; hide it with `disabled` when the count is zero.',
      'Use the theme primary or red for alerts, never several colors at once.',
    ],
    examples: {
      'Alerts bell': () => (
        <BaseIndicator inline label="3" size={16} color="red">
          <BaseActionIcon variant="default" size="lg" aria-label="3 new alerts">
            <IconBell size={18} />
          </BaseActionIcon>
        </BaseIndicator>
      ),
    },
  },
  {
    name: 'BaseOverflowList',
    category: 'Data display',
    summary:
      'A single row of items that collapses whatever does not fit into a "+N" item, for tags or assignees in tight space.',
    do: [
      'Render compact items (badges, avatars) and a matching "+N more" badge in `renderOverflow`.',
      'Use `maxRows` when two rows are acceptable.',
    ],
    examples: {
      'Assigned SKUs': () => (
        <BaseBox maw={260}>
          <BaseOverflowList
            data={assignedSkus}
            gap="xs"
            renderItem={(sku) => (
              <BaseBadge variant="light" color="gray">
                {sku}
              </BaseBadge>
            )}
            renderOverflow={(hidden) => (
              <BaseBadge variant="light">+{hidden.length} more</BaseBadge>
            )}
          />
        </BaseBox>
      ),
    },
  },
  {
    name: 'BasePersona',
    category: 'Data display',
    summary:
      'A person row (initials avatar, name, role, optional presence) for owners, sales reps and contacts.',
    do: [
      'Pass `name` and a short `secondaryText` (role or region); initials and color come from the name.',
      'Show `presence` only when it is live data.',
    ],
    examples: {
      'Sales rep': () => (
        <BasePersona
          name="Dana Ortiz"
          secondaryText="Sales rep, North region"
          tertiaryText="On Shipment 12"
          presence="available"
        />
      ),
    },
  },
  {
    name: 'BaseRollingNumber',
    category: 'Data display',
    summary:
      'A number that rolls its digits when the value changes, for live counters such as orders shipped today.',
    do: [
      'Use it only for values that change while the user watches; static numbers belong in `TexoStat`.',
      'Set `thousandSeparator` and `decimalScale` to match how the number is shown elsewhere.',
    ],
    examples: {
      'Live orders': () => {
        const [orders, { increment }] = useBaseCounter(4812);
        return (
          <BaseGroup gap="md">
            <BaseStack gap="2xs">
              <BaseText size="sm" c="dimmed">
                Orders shipped today
              </BaseText>
              <BaseRollingNumber
                value={orders}
                thousandSeparator
                fz="xl"
                fw={700}
              />
            </BaseStack>
            <BaseButton variant="default" onClick={increment}>
              Record order
            </BaseButton>
          </BaseGroup>
        );
      },
    },
  },
  {
    name: 'BaseStat',
    category: 'Data display',
    summary:
      'A label, value and change in one block, for a single metric inside a custom layout.',
    do: [
      'On pages prefer `TexoStat` or `TexoKpiRow`, which format with `TexoFormat` and share one surface.',
      'Set `positiveDirection="down"` for costs so a drop shows as good news.',
    ],
    dont: ['Do not color the value yourself; `diff` carries good or bad news.'],
    examples: {
      'Software spend': () => (
        <BaseStat
          label="Software spend, December"
          value={15560}
          prefix="$"
          thousandSeparator
          diff={-3.8}
          positiveDirection="down"
          icon={<IconReceipt size={18} />}
        />
      ),
    },
  },
  {
    name: 'BaseTable',
    category: 'Data display',
    summary:
      'A plain HTML table with theme styles, for small fixed grids (a spec sheet, a price breakdown) inside another block.',
    do: [
      'For any list of records the user scans, sorts or filters, use `TexoTableView` instead.',
      'Right-align numeric columns with `ta="right"` on both the header and the cells.',
    ],
    dont: [
      'Do not hand-build record lists, search or pagination on `BaseTable`; `TexoTableView` already does it.',
    ],
    layout: 'block',
    examples: {
      'Product specs': () => (
        <BaseTable highlightOnHover>
          <BaseTable.Thead>
            <BaseTable.Tr>
              <BaseTable.Th>SKU</BaseTable.Th>
              <BaseTable.Th>Product</BaseTable.Th>
              <BaseTable.Th ta="right">Year</BaseTable.Th>
              <BaseTable.Th ta="right">Margin</BaseTable.Th>
            </BaseTable.Tr>
          </BaseTable.Thead>
          <BaseTable.Tbody>
            {productSpecs.map((row) => (
              <BaseTable.Tr key={row.sku}>
                <BaseTable.Td>{row.sku}</BaseTable.Td>
                <BaseTable.Td>{row.product}</BaseTable.Td>
                <BaseTable.Td ta="right">{row.year}</BaseTable.Td>
                <BaseTable.Td ta="right">
                  {formatTexoValue(row.margin, 'number', { digits: 1 })} %
                </BaseTable.Td>
              </BaseTable.Tr>
            ))}
          </BaseTable.Tbody>
        </BaseTable>
      ),
    },
  },
  {
    name: 'BaseThemeIcon',
    category: 'Data display',
    summary:
      'An icon on a tinted square, for marking the type of a row or section (a product, an invoice) at a glance.',
    do: [
      'Use `variant="light"` with the theme primary or a status color, and an 18px Tabler icon.',
      'Pair it with a title and description as one unit.',
    ],
    dont: ['Do not put a theme icon on every row of a list; it becomes noise.'],
    examples: {
      'Record header': () => (
        <BaseGroup gap="sm">
          <BaseThemeIcon variant="light" size="lg" radius="md">
            <IconBuildingWarehouse size={18} />
          </BaseThemeIcon>
          <BaseStack gap="2xs">
            <BaseText fw={600}>Order 4821</BaseText>
            <BaseText size="sm" c="dimmed">
              Northwind Traders, 14 pallets
            </BaseText>
          </BaseStack>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseTimeline',
    category: 'Data display',
    summary:
      'A vertical list of dated events, for the history of a record (order placed, approved, dispatched).',
    do: [
      'Set `active` to the index of the latest finished step; later steps stay gray.',
      'Give each item a `title` and one dimmed line with the date and who did it.',
    ],
    dont: [
      'Do not use it for steps the user still has to do; use `BaseStepper`.',
    ],
    examples: {
      'Order history': () => (
        <BaseTimeline active={2} bulletSize={24} lineWidth={2}>
          <BaseTimeline.Item
            title="Order placed"
            bullet={<IconFileInvoice size={14} />}
          >
            <BaseText size="sm" c="dimmed">
              Dec 12, 2026 by Northwind Traders
            </BaseText>
          </BaseTimeline.Item>
          <BaseTimeline.Item title="Approved" bullet={<IconCheck size={14} />}>
            <BaseText size="sm" c="dimmed">
              Dec 13, 2026 by Dana Ortiz
            </BaseText>
          </BaseTimeline.Item>
          <BaseTimeline.Item
            title="Dispatched on SK-03"
            bullet={<IconPackage size={14} />}
          >
            <BaseText size="sm" c="dimmed">
              Dec 14, 2026, ETA 2:40 pm
            </BaseText>
          </BaseTimeline.Item>
          <BaseTimeline.Item
            title="Delivered"
            bullet={<IconBuildingWarehouse size={14} />}
          >
            <BaseText size="sm" c="dimmed">
              Pending
            </BaseText>
          </BaseTimeline.Item>
        </BaseTimeline>
      ),
    },
  },
  {
    name: 'BaseTree',
    category: 'Data display',
    summary:
      'An expandable hierarchy (warehouses and their products, folders and files) for browsing nested records.',
    do: [
      'Control expansion with `useBaseTree({ initialExpandedState })` and render a chevron in `renderNode`.',
      'Spread `elementProps` on the row so clicks and keyboard navigation work.',
    ],
    examples: {
      Warehouses: () => {
        const tree = useBaseTree({ initialExpandedState: { north: true } });
        return (
          <BaseTree
            data={warehouseTree}
            tree={tree}
            renderNode={({ node, expanded, hasChildren, elementProps }) => (
              <BaseGroup gap="xs" py="2xs" {...elementProps}>
                {hasChildren ? (
                  expanded ? (
                    <IconChevronDown size={16} />
                  ) : (
                    <IconChevronRight size={16} />
                  )
                ) : (
                  <IconPackage size={16} />
                )}
                {hasChildren && <IconFolder size={16} />}
                <BaseText size="sm">{node.label}</BaseText>
              </BaseGroup>
            )}
          />
        );
      },
    },
  },
  {
    name: 'BaseCarousel',
    category: 'Data display',
    summary:
      'A horizontally scrolling row of slides, for browsing a few peer items (active shipments, photos) one at a time.',
    do: [
      'Show part of the next slide with `slideSize="80%"` so the user sees there is more.',
      'Use bordered slides (`BasePaper withBorder`) with the same content shape on each.',
      'Set `withControls={false}` when slides hold text; the arrows sit on top of slide content (users drag or swipe instead).',
    ],
    dont: [
      'Do not hide important records in a carousel; lists and tables show everything at once.',
    ],
    examples: {
      'Active shipments': () => (
        <BaseCarousel
          slideSize="80%"
          slideGap="md"
          withControls={false}
          emblaOptions={{ align: 'start' }}
        >
          {shipmentSlides.map((slide) => (
            <BaseCarousel.Slide key={slide.shipment}>
              <BasePaper withBorder p="md">
                <BaseStack gap="xs">
                  <BaseStack gap="2xs">
                    <BaseText fw={600}>{slide.shipment}</BaseText>
                    <BaseText size="sm" c="dimmed">
                      {slide.rep}
                    </BaseText>
                  </BaseStack>
                  <BaseGroup gap="xs">
                    <BaseBadge variant="light">{slide.stops} stops</BaseBadge>
                    <BaseBadge variant="light" color="gray">
                      ETA {slide.eta}
                    </BaseBadge>
                  </BaseGroup>
                </BaseStack>
              </BasePaper>
            </BaseCarousel.Slide>
          ))}
        </BaseCarousel>
      ),
    },
  },
]);
