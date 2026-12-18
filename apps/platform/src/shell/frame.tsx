// The platform's app frame around every layer: a left sidebar (app, page nav, account menu), a slim top bar
// (sidebar toggle, breadcrumbs from the route, search, History, Ask AI), an inset content surface and the ⌘K palette.
// App-agnostic: pages come from the layer on screen (`pages.json`), records from the app config's `search`.
import type { MouseEvent, ReactNode } from 'react';
import {
  ActionIcon,
  Anchor,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Group,
  Menu,
  Text,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import { Spotlight } from '@mantine/spotlight';
import {
  IconArrowDown,
  IconArrowUp,
  IconBell,
  IconBolt,
  IconBox,
  IconBriefcase,
  IconBuilding,
  IconCalendar,
  IconCar,
  IconCash,
  IconChartBar,
  IconChartLine,
  IconChartPie,
  IconClipboard,
  IconClock,
  IconCoin,
  IconCornerDownLeft,
  IconCreditCard,
  IconDatabase,
  IconFile,
  IconFileInvoice,
  IconFiles,
  IconFlag,
  IconFolder,
  IconGasStation,
  IconHistory,
  IconHome,
  IconInbox,
  IconLayoutDashboard,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconList,
  IconListCheck,
  IconLogout,
  IconMail,
  IconMap,
  IconMapPin,
  IconMenu2,
  IconMessage,
  IconMoon,
  IconPackage,
  IconPalette,
  IconReceipt,
  IconReport,
  IconSearch,
  IconSelector,
  IconSettings,
  IconShoppingCart,
  IconSparkles,
  IconStar,
  IconSun,
  IconTable,
  IconTag,
  IconTool,
  IconTruck,
  IconUser,
  IconUsers,
  IconUsersGroup,
  IconWorld,
  type Icon,
} from '@tabler/icons-react';
import { formatKeys, isMac, TexoNavItem } from '@texo/ui';
import type { TexoColorScheme } from '@texo/tokens';
import type { NavIcon, Page } from '../pages';
import { linkClick, type Router } from '../router';
import classes from './frame.module.css';

const icons: Record<NavIcon, Icon> = {
  home: IconHome,
  dashboard: IconLayoutDashboard,
  'chart-bar': IconChartBar,
  'chart-line': IconChartLine,
  'chart-pie': IconChartPie,
  report: IconReport,
  table: IconTable,
  list: IconList,
  'list-check': IconListCheck,
  file: IconFile,
  files: IconFiles,
  invoice: IconFileInvoice,
  receipt: IconReceipt,
  clipboard: IconClipboard,
  inbox: IconInbox,
  mail: IconMail,
  message: IconMessage,
  bell: IconBell,
  calendar: IconCalendar,
  clock: IconClock,
  users: IconUsers,
  user: IconUser,
  building: IconBuilding,
  briefcase: IconBriefcase,
  truck: IconTruck,
  car: IconCar,
  'gas-station': IconGasStation,
  map: IconMap,
  'map-pin': IconMapPin,
  box: IconBox,
  package: IconPackage,
  'shopping-cart': IconShoppingCart,
  'credit-card': IconCreditCard,
  cash: IconCash,
  coin: IconCoin,
  tag: IconTag,
  tool: IconTool,
  settings: IconSettings,
  database: IconDatabase,
  folder: IconFolder,
  star: IconStar,
  flag: IconFlag,
  bolt: IconBolt,
  world: IconWorld,
};
/** A page's nav icon; pages without one get a plain file. */
export const pageIcon = (page: { icon?: NavIcon }, size = 16) => {
  const Glyph = page.icon ? icons[page.icon] : IconFile;
  return <Glyph size={size} stroke={1.75} aria-hidden />;
};

/** A layer page as the shell sees it (the layer module's `pages`). */
export type ShellPage = Omit<Page, 'file'>;
type Account = { id: string; name: string; title: string };

/** Initials for an avatar: "Fleet fuel" -> "FF", "Dana" -> "D". */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

/** A shortcut as quiet text (`⌘K`, `Ctrl+K`), for buttons, menus and the palette. */
function Keys({ keys, dimmed = true }: { keys: string; dimmed?: boolean }) {
  return (
    <Text
      span
      size="xs"
      c={dimmed ? 'dimmed' : 'inherit'}
      className={classes.keys}
    >
      {formatKeys(keys)
        .map((glyphs) => glyphs.join(isMac ? '' : '+'))
        .join(' ')}
    </Text>
  );
}

/** A label and its shortcut, for tooltips. */
const withKeys = (label: string, keys: string) => (
  <Group gap="xs" wrap="nowrap">
    <span>{label}</span>
    <Keys keys={keys} dimmed={false} />
  </Group>
);

type SidebarProps = {
  title: string;
  pages: ShellPage[];
  active: string | undefined;
  router: Router;
  collapsed: boolean;
  /** Called after a nav click (the narrow drawer closes). */
  onNavigate?(): void;
  account: ReactNode;
};

/** App name, page nav and the account menu; `collapsed` = icons only. */
export function Sidebar({
  title,
  pages,
  active,
  router,
  collapsed,
  onNavigate,
  account,
}: SidebarProps) {
  return (
    <>
      <div className={classes.brand}>
        <Avatar
          size={18}
          radius="sm"
          variant="filled"
          classNames={{ root: classes.mark, placeholder: classes.markInitials }}
        >
          {initials(title)}
        </Avatar>
        {!collapsed && (
          <Text size="sm" truncate title={title} className={classes.appName}>
            {title}
          </Text>
        )}
      </div>
      <nav aria-label="Pages" className={classes.nav}>
        {pages
          .filter((p) => p.nav)
          .map((p) => (
            <TexoNavItem
              key={p.path}
              href={p.path}
              label={p.title}
              icon={pageIcon(p)}
              active={p.path === active}
              collapsed={collapsed}
              onClick={(event: MouseEvent<HTMLElement>) => {
                linkClick(router, p.path)(event);
                onNavigate?.();
              }}
            />
          ))}
      </nav>
      <div className={classes.account}>{account}</div>
    </>
  );
}

type AccountMenuProps = {
  me: Account;
  others: Account[];
  collapsed: boolean;
  scheme: TexoColorScheme;
  /** The viewer chose a scheme over the app theme's. */
  overridden: boolean;
  onScheme(scheme: TexoColorScheme | null): void;
  onSwitch(id: string): void;
  onSignOut(): void;
  /** Admin only: the Team default (Promote) items. */
  admin?: ReactNode;
};

/** The signed-in person at the foot of the sidebar: theme, Team default (admins), switch user, sign out. */
export function AccountMenu({
  me,
  others,
  collapsed,
  scheme,
  overridden,
  onScheme,
  onSwitch,
  onSignOut,
  admin,
}: AccountMenuProps) {
  const dark = scheme === 'dark';
  return (
    <Menu position={collapsed ? 'right-end' : 'top-start'} width={240}>
      <Menu.Target>
        <UnstyledButton
          className={classes.accountButton}
          data-collapsed={collapsed || undefined}
          aria-label={`Account: ${me.name}, ${me.title}`}
        >
          <Avatar size={18} radius="xl" color="initials" name={me.name}>
            {initials(me.name)}
          </Avatar>
          {!collapsed && (
            <>
              <Text size="sm" fw={500} truncate className={classes.accountName}>
                {me.name}
              </Text>
              <IconSelector
                size={14}
                stroke={1.75}
                className={classes.accountChevron}
                aria-hidden
              />
            </>
          )}
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <div className={classes.menuHeader}>
          <Text size="sm" fw={600} truncate>
            {me.name}
          </Text>
          <Text size="xs" c="dimmed" truncate>
            {me.title}
          </Text>
        </div>
        <Menu.Divider />
        <Menu.Item
          leftSection={
            dark ? (
              <IconSun size={16} stroke={1.75} />
            ) : (
              <IconMoon size={16} stroke={1.75} />
            )
          }
          rightSection={<Keys keys="mod+shift+l" />}
          onClick={() => onScheme(dark ? 'light' : 'dark')}
        >
          {dark ? 'Light theme' : 'Dark theme'}
        </Menu.Item>
        {overridden && (
          <Menu.Item
            leftSection={<IconPalette size={16} stroke={1.75} />}
            onClick={() => onScheme(null)}
          >
            Use the app's theme
          </Menu.Item>
        )}
        {admin}
        {others.length > 0 && (
          <>
            <Menu.Label>Switch user</Menu.Label>
            {others.map((u) => (
              <Menu.Item
                key={u.id}
                leftSection={
                  <Avatar size={16} radius="xl" color="initials" name={u.name}>
                    {initials(u.name)}
                  </Avatar>
                }
                rightSection={
                  <Text size="xs" c="dimmed">
                    {u.title}
                  </Text>
                }
                onClick={() => onSwitch(u.id)}
              >
                {u.name}
              </Menu.Item>
            ))}
          </>
        )}
        <Menu.Divider />
        <Menu.Item
          leftSection={<IconLogout size={16} stroke={1.75} />}
          onClick={onSignOut}
        >
          Sign out
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

/** Team default (Promote) items for the account menu. */
export function TeamDefaultItems({
  items,
  disabled,
}: {
  items: { key: string; label: string; onClick(): void }[];
  disabled: boolean;
}) {
  return (
    <>
      <Menu.Label>Make the team default</Menu.Label>
      {items.length ? (
        items.map((item) => (
          <Menu.Item
            key={item.key}
            leftSection={<IconUsersGroup size={16} stroke={1.75} />}
            disabled={disabled}
            onClick={item.onClick}
          >
            {item.label}
          </Menu.Item>
        ))
      ) : (
        <Menu.Item
          disabled
          leftSection={<IconUsersGroup size={16} stroke={1.75} />}
        >
          No personal pages yet
        </Menu.Item>
      )}
    </>
  );
}

type Crumb = { title: string; path?: string };

type TopBarProps = {
  crumbs: Crumb[];
  router: Router;
  narrow: boolean;
  collapsed: boolean;
  onSidebar(): void;
  /** The stage badge ("Local", "Preview"); null in production. */
  stage: string | null;
  onHistory?: () => void;
  assistant?: {
    open: boolean;
    toggle(): void;
    ref: React.Ref<HTMLButtonElement>;
  };
};

/** Sidebar toggle, the route's breadcrumbs, then search, History and Ask AI. */
export function TopBar({
  crumbs,
  router,
  narrow,
  collapsed,
  onSidebar,
  stage,
  onHistory,
  assistant,
}: TopBarProps) {
  return (
    <header className={classes.topbar}>
      <Tooltip
        label={
          narrow
            ? 'Open menu'
            : withKeys(
                collapsed ? 'Expand sidebar' : 'Collapse sidebar',
                'mod+b',
              )
        }
      >
        <ActionIcon
          variant="subtle"
          color="gray"
          aria-label={
            narrow
              ? 'Open menu'
              : collapsed
                ? 'Expand sidebar'
                : 'Collapse sidebar'
          }
          onClick={onSidebar}
        >
          {narrow ? (
            <IconMenu2 size={16} stroke={1.75} />
          ) : collapsed ? (
            <IconLayoutSidebarLeftExpand size={16} stroke={1.75} />
          ) : (
            <IconLayoutSidebarLeftCollapse size={16} stroke={1.75} />
          )}
        </ActionIcon>
      </Tooltip>
      <nav aria-label="Breadcrumbs" className={classes.crumbs}>
        <Breadcrumbs
          separator="/"
          separatorMargin="xs"
          style={{ flexWrap: 'nowrap' }}
        >
          {crumbs.map((c, i) =>
            c.path && i < crumbs.length - 1 ? (
              <Anchor
                key={i}
                href={c.path}
                size="sm"
                c="dimmed"
                className={classes.crumbLink}
                onClick={linkClick(router, c.path)}
              >
                {c.title}
              </Anchor>
            ) : (
              <Text
                key={i}
                size="sm"
                fw={500}
                truncate
                title={c.title}
                aria-current={i === crumbs.length - 1 ? 'page' : undefined}
              >
                {c.title}
              </Text>
            ),
          )}
        </Breadcrumbs>
      </nav>
      {stage && (
        <Badge variant="light" color="violet" size="sm">
          {stage}
        </Badge>
      )}
      <Group gap="xs" wrap="nowrap" ml="auto">
        {narrow ? (
          <ActionIcon
            variant="subtle"
            color="gray"
            size="input-xs"
            aria-label="Search"
            onClick={() => Spotlight.open()}
          >
            <IconSearch size={16} stroke={1.75} />
          </ActionIcon>
        ) : (
          <Button
            variant="default"
            size="xs"
            className={classes.search}
            leftSection={<IconSearch size={14} />}
            rightSection={<Keys keys="mod+k" />}
            onClick={() => Spotlight.open()}
          >
            Search
          </Button>
        )}
        {onHistory && (
          <Tooltip label="History">
            <ActionIcon
              variant="subtle"
              color="gray"
              size="input-xs"
              aria-label="History"
              onClick={onHistory}
            >
              <IconHistory size={16} stroke={1.75} />
            </ActionIcon>
          </Tooltip>
        )}
        {assistant && (
          <Tooltip label={withKeys('Ask AI', 'mod+j')}>
            <Button
              ref={assistant.ref}
              size="xs"
              variant={assistant.open ? 'light' : 'default'}
              leftSection={<IconSparkles size={14} />}
              aria-expanded={assistant.open}
              onClick={assistant.toggle}
            >
              Ask AI
            </Button>
          </Tooltip>
        )}
      </Group>
    </header>
  );
}

/** One row of the ⌘K palette. */
type PaletteItem = {
  id: string;
  label: string;
  description?: string;
  /** A short note on the row's right, in secondary ink (shortcut keys win when both are set). */
  hint?: string;
  icon?: ReactNode;
  keys?: string;
  run(): void;
};
export type PaletteGroup = { label: string; items: PaletteItem[] };

/** The ⌘K palette (Mantine Spotlight): groups of pages, records and actions, already filtered by the shell. */
export function Palette({
  query,
  onQuery,
  groups,
  loading,
}: {
  query: string;
  onQuery(query: string): void;
  groups: PaletteGroup[];
  /** Records for the query are still on their way from the server. */
  loading: boolean;
}) {
  const empty = groups.every((g) => !g.items.length);
  return (
    <Spotlight.Root
      query={query}
      onQueryChange={onQuery}
      shortcut="mod + K"
      tagsToIgnore={[]}
      scrollable
      maxHeight={440}
      size={640}
      shadow="lg"
      overlayProps={{ backgroundOpacity: 0.2, blur: 0 }}
    >
      <Spotlight.Search
        placeholder="Search pages, records and actions"
        leftSection={<IconSearch size={16} stroke={1.75} />}
        // Open with the first row selected so Enter runs it (Spotlight selects the first row only after typing);
        // Spotlight's own ArrowDown handler moves the selection, so its store stays in step.
        onFocus={(e) => {
          if (
            !e.currentTarget
              .closest('[role="dialog"]')
              ?.querySelector('[data-selected]')
          )
            e.currentTarget.dispatchEvent(
              new KeyboardEvent('keydown', {
                key: 'ArrowDown',
                code: 'ArrowDown',
                bubbles: true,
              }),
            );
        }}
      />
      <Spotlight.ActionsList>
        {groups
          .filter((g) => g.items.length)
          .map((g) => (
            <Spotlight.ActionsGroup key={g.label} label={g.label}>
              {g.items.map((item) => (
                <Spotlight.Action
                  key={item.id}
                  label={item.label}
                  description={item.description}
                  leftSection={item.icon}
                  rightSection={
                    item.keys ? (
                      <Keys keys={item.keys} />
                    ) : item.hint ? (
                      <Text size="xs" c="dimmed">
                        {item.hint}
                      </Text>
                    ) : undefined
                  }
                  onClick={item.run}
                />
              ))}
            </Spotlight.ActionsGroup>
          ))}
        {empty && (
          <Spotlight.Empty>
            {loading ? 'Searching records…' : 'Nothing matches'}
          </Spotlight.Empty>
        )}
      </Spotlight.ActionsList>
      <Spotlight.Footer>
        <Group gap="md" wrap="nowrap">
          <Group gap="2xs" wrap="nowrap">
            <span
              role="img"
              aria-label="Up and down"
              className={classes.keyIcons}
            >
              <IconArrowUp size={12} stroke={1.75} />
              <IconArrowDown size={12} stroke={1.75} />
            </span>
            to navigate
          </Group>
          <Group gap="2xs" wrap="nowrap">
            <IconCornerDownLeft
              size={12}
              stroke={1.75}
              role="img"
              aria-label="Enter"
            />
            to open
          </Group>
          <span>esc to close</span>
        </Group>
      </Spotlight.Footer>
    </Spotlight.Root>
  );
}

/** True when every word of `query` is in `text` (case-insensitive). */
export const matches = (query: string, text: string) => {
  const hay = text.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
};
