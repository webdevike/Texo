import {
  IconChartBar,
  IconBuildingWarehouse,
  IconFileInvoice,
  IconLayoutDashboard,
  IconPackage,
  IconSettings,
  IconUsers,
} from '@tabler/icons-react';
import {
  BaseAnchor,
  BaseBox,
  BaseBreadcrumbs,
  BaseBurger,
  BaseButton,
  BaseFloatingIndicator,
  BaseGroup,
  BaseMenu,
  BaseMenubar,
  BaseNavLink,
  BasePagination,
  BaseStack,
  BaseStepper,
  BaseTabs,
  BaseText,
  BaseUnstyledButton,
  TexoNavItem,
  TexoNavSection,
  useBaseDisclosure,
  useBaseSetState,
} from '@texo/ui';

import { defineDocs } from './define';

const periods = ['Week', 'Month', 'Quarter', 'Year'];

export default defineDocs([
  {
    name: 'BaseTabs',
    category: 'Navigation',
    summary:
      'Switches between views of the same record or page (overview, orders, invoices) without leaving it.',
    do: [
      'Use short nouns as tab labels and keep the most used view first.',
      'Use `defaultValue` for a plain switch; control `value` only when the URL or other state must follow it.',
      'Put tab content in `BaseTabs.Panel` with `pt="md"`.',
    ],
    dont: [
      'Do not use tabs for steps in a sequence; use `BaseStepper`.',
      'Do not use more than six tabs.',
    ],
    examples: {
      RecordViews: () => (
        <BaseTabs defaultValue="overview">
          <BaseTabs.List>
            <BaseTabs.Tab
              value="overview"
              leftSection={<IconLayoutDashboard size={16} />}
            >
              Overview
            </BaseTabs.Tab>
            <BaseTabs.Tab
              value="orders"
              leftSection={<IconBuildingWarehouse size={16} />}
            >
              Orders
            </BaseTabs.Tab>
            <BaseTabs.Tab
              value="invoices"
              leftSection={<IconFileInvoice size={16} />}
            >
              Invoices
            </BaseTabs.Tab>
          </BaseTabs.List>
          <BaseTabs.Panel value="overview" pt="md">
            <BaseText size="sm">
              SO-103 was overcharged $118 across 4 invoices this week.
            </BaseText>
          </BaseTabs.Panel>
          <BaseTabs.Panel value="orders" pt="md">
            <BaseText size="sm">812 units at 3 suppliers.</BaseText>
          </BaseTabs.Panel>
          <BaseTabs.Panel value="invoices" pt="md">
            <BaseText size="sm">2 invoices, both from Acme Supply.</BaseText>
          </BaseTabs.Panel>
        </BaseTabs>
      ),
    },
  },
  {
    name: 'BaseBreadcrumbs',
    category: 'Navigation',
    summary:
      'The path from a section to the current record (Orders / SO-103 / Invoice 4821), shown above a detail page title.',
    do: [
      'Link every crumb except the last, which is the current page as plain text.',
      'Keep it to three or four levels.',
    ],
    dont: ['Do not use breadcrumbs on top-level pages that have no parent.'],
    examples: {
      RecordPath: () => (
        <BaseBreadcrumbs>
          <BaseAnchor href="#orders" size="sm">
            Orders
          </BaseAnchor>
          <BaseAnchor href="#orders-so103" size="sm">
            SO-103
          </BaseAnchor>
          <BaseText size="sm" c="dimmed">
            Invoice 4821
          </BaseText>
        </BaseBreadcrumbs>
      ),
    },
  },
  {
    name: 'BaseBurger',
    category: 'Navigation',
    summary:
      'The three-line button that opens and closes the sidebar on small screens.',
    do: [
      'Drive `opened` from the same `useBaseDisclosure` as the navbar.',
      'Always give it an `aria-label`.',
    ],
    dont: [
      'Do not show it on desktop layouts where the sidebar is always visible.',
    ],
    examples: {
      Toggle: () => {
        const [opened, { toggle }] = useBaseDisclosure(false);
        return (
          <BaseGroup gap="sm">
            <BaseBurger
              opened={opened}
              onClick={toggle}
              size="sm"
              aria-label={opened ? 'Close navigation' : 'Open navigation'}
            />
            <BaseText size="sm" c="dimmed">
              {opened ? 'Navigation open' : 'Navigation closed'}
            </BaseText>
          </BaseGroup>
        );
      },
    },
  },
  {
    name: 'BaseFloatingIndicator',
    category: 'Navigation',
    summary:
      'A highlight that glides to the selected control, for building custom segmented switches and tab bars.',
    do: [
      'Reach for `BaseSegmentedControl` or `BaseTabs` first; use this only for a custom control they cannot express.',
      'Keep the parent and the selected control in `useBaseSetState` via ref callbacks, set only when they change.',
    ],
    examples: {
      PeriodSwitch: () => {
        const [state, setState] = useBaseSetState<{
          period: string;
          parent: HTMLDivElement | null;
          target: HTMLButtonElement | null;
        }>({
          period: 'Month',
          parent: null,
          target: null,
        });
        return (
          <BaseBox
            pos="relative"
            p="2xs"
            bg="var(--mantine-color-default-hover)"
            bdrs="md"
            w="fit-content"
            ref={(node: HTMLDivElement | null) => {
              if (node && node !== state.parent) setState({ parent: node });
            }}
          >
            <BaseGroup gap={0} wrap="nowrap">
              {periods.map((period) => (
                <BaseUnstyledButton
                  key={period}
                  px="sm"
                  py="2xs"
                  pos="relative"
                  aria-pressed={state.period === period}
                  onClick={() => setState({ period })}
                  ref={(node: HTMLButtonElement | null) => {
                    if (
                      node &&
                      period === state.period &&
                      node !== state.target
                    )
                      setState({ target: node });
                  }}
                >
                  <BaseText
                    size="sm"
                    fw={500}
                    pos="relative"
                    style={{ zIndex: 1 }}
                  >
                    {period}
                  </BaseText>
                </BaseUnstyledButton>
              ))}
            </BaseGroup>
            <BaseFloatingIndicator
              target={state.target}
              parent={state.parent}
              bg="var(--mantine-color-body)"
              bdrs="sm"
            />
          </BaseBox>
        );
      },
    },
  },
  {
    name: 'BaseMenubar',
    category: 'Navigation',
    summary:
      'A desktop-style row of menus (File, View, Help) for dense tools and editors where many commands need a home.',
    do: [
      'Group commands the way desktop apps do and keep each menu under about eight items.',
      'Show shortcuts in `rightSection` when they exist.',
    ],
    dont: [
      'Do not use a menubar on ordinary business pages; page actions belong in `TexoPageShell` actions.',
    ],
    examples: {
      Editor: () => (
        <BaseMenubar>
          <BaseMenubar.Menu>
            <BaseMenubar.Target>File</BaseMenubar.Target>
            <BaseMenubar.Dropdown>
              <BaseMenu.Item>New report</BaseMenu.Item>
              <BaseMenu.Item>Export as CSV</BaseMenu.Item>
            </BaseMenubar.Dropdown>
          </BaseMenubar.Menu>
          <BaseMenubar.Menu>
            <BaseMenubar.Target>View</BaseMenubar.Target>
            <BaseMenubar.Dropdown>
              <BaseMenu.Item>Show overcharged only</BaseMenu.Item>
              <BaseMenu.Item>Group by supplier</BaseMenu.Item>
            </BaseMenubar.Dropdown>
          </BaseMenubar.Menu>
          <BaseMenubar.Menu>
            <BaseMenubar.Target>Help</BaseMenubar.Target>
            <BaseMenubar.Dropdown>
              <BaseMenu.Item>How fair price works</BaseMenu.Item>
            </BaseMenubar.Dropdown>
          </BaseMenubar.Menu>
        </BaseMenubar>
      ),
    },
  },
  {
    name: 'BaseNavLink',
    category: 'Navigation',
    summary:
      'A sidebar row with icon, label, optional description and nested children, for custom navigation lists.',
    do: [
      "In the app sidebar use `TexoNavItem` and `TexoNavSection`, which follow the theme's sidebar settings; use `BaseNavLink` for in-page lists.",
      'Mark the current item with `active` and give every row a 16px icon or none.',
    ],
    examples: {
      Nested: () => (
        <BaseStack gap={0} maw={260}>
          <BaseNavLink
            href="#overview"
            label="Overview"
            leftSection={<IconLayoutDashboard size={16} />}
          />
          <BaseNavLink
            label="Sales"
            leftSection={<IconPackage size={16} />}
            defaultOpened
          >
            <BaseNavLink href="#orders" label="Orders" active />
            <BaseNavLink href="#customers" label="Customers" />
          </BaseNavLink>
          <BaseNavLink
            href="#reports"
            label="Reports"
            description="Monthly sales and cost summaries"
            leftSection={<IconChartBar size={16} />}
          />
        </BaseStack>
      ),
    },
  },
  {
    name: 'BasePagination',
    category: 'Navigation',
    summary:
      'Page number controls for a long list that the user moves through in fixed pages.',
    do: [
      'Show the range next to it ("26-50 of 284").',
      'Prefer `TexoTableView`, which paginates on its own; use this for custom lists.',
    ],
    dont: ['Do not paginate lists shorter than one page.'],
    examples: {
      WithRange: () => {
        const [state, setState] = useBaseSetState({ page: 2 });
        const from = (state.page - 1) * 25 + 1;
        return (
          <BaseGroup justify="space-between">
            <BaseText size="sm" c="dimmed">
              {from}-{Math.min(from + 24, 284)} of 284 orders
            </BaseText>
            <BasePagination
              total={12}
              value={state.page}
              onChange={(page) => setState({ page })}
              size="sm"
            />
          </BaseGroup>
        );
      },
    },
  },
  {
    name: 'BaseStepper',
    category: 'Navigation',
    summary:
      'Shows progress through a multi-step flow (connect a payment provider, map products, review) and the content of the current step.',
    do: [
      'Keep the step in state and move it with Back and Next buttons below the stepper.',
      'Give each step a short `label` and a `description` that says what happens there.',
    ],
    dont: [
      'Do not use a stepper for views the user switches freely; use `BaseTabs`.',
    ],
    layout: 'block',
    examples: {
      Setup: () => {
        const [state, setState] = useBaseSetState({ step: 1 });
        return (
          <BaseStack gap="md">
            <BaseStepper
              active={state.step}
              onStepClick={(step) => setState({ step })}
              size="sm"
            >
              <BaseStepper.Step
                label="Payments"
                description="Connect your provider"
              >
                <BaseText size="sm">Connected to WEX, 12 cards found.</BaseText>
              </BaseStepper.Step>
              <BaseStepper.Step
                label="Products"
                description="Match SKUs to warehouses"
              >
                <BaseText size="sm">
                  Match each SKU to the warehouse that stocks it.
                </BaseText>
              </BaseStepper.Step>
              <BaseStepper.Step label="Review" description="Check and start">
                <BaseText size="sm">
                  Review the first week of orders before alerts start.
                </BaseText>
              </BaseStepper.Step>
              <BaseStepper.Completed>
                <BaseText size="sm">
                  Setup done. Your first audit runs tonight.
                </BaseText>
              </BaseStepper.Completed>
            </BaseStepper>
            <BaseGroup justify="flex-end" gap="sm">
              <BaseButton
                variant="default"
                disabled={state.step === 0}
                onClick={() => setState({ step: state.step - 1 })}
              >
                Back
              </BaseButton>
              <BaseButton
                disabled={state.step === 3}
                onClick={() => setState({ step: state.step + 1 })}
              >
                Next
              </BaseButton>
            </BaseGroup>
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'TexoNavItem',
    category: 'Navigation',
    summary:
      "One row of the app sidebar (icon and label) that follows the theme's sidebar density and active indicator.",
    do: [
      'Use it for every sidebar destination, with an 18px Tabler icon and a one or two word label.',
      'Pass `href` for links and `active` for the current page.',
      'Pass `collapsed` for an icon-only rail; the label moves into a tooltip.',
    ],
    dont: [
      "Do not style sidebar rows yourself; the theme's sidebar settings drive height and active color.",
    ],
    examples: {
      Sidebar: () => (
        <BaseStack gap={0} maw={240}>
          <TexoNavItem
            href="#overview"
            icon={<IconLayoutDashboard size={18} />}
            label="Overview"
          />
          <TexoNavItem
            href="#orders"
            icon={<IconPackage size={18} />}
            label="Orders"
            active
          />
          <TexoNavItem
            href="#invoices"
            icon={<IconFileInvoice size={18} />}
            label="Invoices"
          />
          <TexoNavItem
            href="#settings"
            icon={<IconSettings size={18} />}
            label="Settings"
          />
        </BaseStack>
      ),
    },
  },
  {
    name: 'TexoNavSection',
    category: 'Navigation',
    summary:
      'A labeled group of `TexoNavItem` rows in the sidebar; the theme decides whether it shows as plain, labeled or collapsible.',
    do: [
      'Group sidebar items by area ("Sales", "Billing") with two to five items each.',
      'Use `defaultCollapsed` for rarely used groups.',
    ],
    dont: ['Do not nest sections inside sections.'],
    examples: {
      Groups: () => (
        <BaseStack gap="xs" maw={240}>
          <TexoNavSection label="Sales">
            <TexoNavItem
              href="#orders"
              icon={<IconPackage size={18} />}
              label="Orders"
              active
            />
            <TexoNavItem
              href="#customers"
              icon={<IconUsers size={18} />}
              label="Customers"
            />
          </TexoNavSection>
          <TexoNavSection label="Billing">
            <TexoNavItem
              href="#invoices"
              icon={<IconFileInvoice size={18} />}
              label="Invoices"
            />
            <TexoNavItem
              href="#reports"
              icon={<IconChartBar size={18} />}
              label="Reports"
            />
          </TexoNavSection>
        </BaseStack>
      ),
    },
  },
]);
