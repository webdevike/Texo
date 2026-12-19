// Platform shell: sign-in, the app frame (frame.tsx: sidebar, top bar, ⌘K palette), the Ask AI panel
// (assistant.tsx), Current | New/Old toggle, History and Promote. The user's layer (/u/<id>.js) is loaded as a separate
// module so prod, preview and kept builds can be swapped in place; the shell takes its theme from the layer on screen.
// The shell owns the URL (History API): the layer on screen routes it to its pages, so Current | New keeps the page.
import '@mantine/core/styles.css';
import '@mantine/charts/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';
import '@mantine/dropzone/styles.css';
import '@mantine/carousel/styles.css';
import '@mantine/code-highlight/styles.css';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createRoot } from 'react-dom/client';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  CloseButton,
  Drawer,
  Group,
  Loader,
  Paper,
  SegmentedControl,
  Stack,
  Text,
  Timeline,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { useLocalStorage, useMediaQuery } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  formatTexoValue,
  parseTokens,
  TexoThemeProvider,
  useHotkeys,
  useTexoTheme,
  type TexoColorScheme,
  type TexoTokens,
} from '@texo/ui';
import {
  IconArrowBackUp,
  IconCheck,
  IconChevronRight,
  IconHistory,
  IconLayoutSidebarLeftCollapse,
  IconList,
  IconLogout,
  IconMoon,
  IconSparkles,
  IconSun,
  IconUser,
} from '@tabler/icons-react';
import app from 'texo:app';
import { isUser, origin, stageLabel } from '../app';
import { failureOf, type AssistantProps, type ChangeState } from '../assistant';
import type { Overrides } from '../build';
import { activeNav, matchRoute } from '../pages';
import { recordGroups, type SearchFound } from '../search';
import type { Router } from '../router';
import { changeToFollow, openable, peekLine } from './ask';
import {
  AssistantChat,
  AssistantFrame,
  AssistantSheet,
  narrowQuery,
  useConversation,
  usePanelWidth,
  type ChatLayer,
} from './assistant';
import {
  AccountMenu,
  matches,
  pageIcon,
  Palette,
  Sidebar,
  TeamDefaultItems,
  TopBar,
  type PaletteGroup,
  type ShellPage,
} from './frame';
import classes from './frame.module.css';
import type { Appearance, Ctx } from './layer';
import { nextSheet, type SheetEvent, type SheetState } from './sheet.machine';

/** `url`: where the watcher deployed the preview (the preview stage). */
type Job = {
  id: string;
  state: ChangeState;
  prompt: string;
  error: string | null;
  user: string;
  url: string | null;
};
type Version = {
  n: number;
  layer: string;
  build: string;
  at: string;
  prompt: string;
  who: string;
};
/** A layer module; `styles` is its build's stylesheet, `tokens` its merged theme (builds from before lack it). */
type Layer = ChatLayer & {
  mount(el: HTMLElement, ctx: Ctx): () => void;
  styles?: string;
  pages?: ShellPage[];
  tokens?: TexoTokens;
};
type Compare = { label: 'New' | 'Old'; url: string; version?: Version };

type UserId = string;
const users = app.users;
// A local-only app (`texo dev`) has no preview stage: its previews are kept builds on its own origin.
const previewOrigin = app.workersSubdomain ? origin(app, 'preview') : '';
const preview = !!previewOrigin && location.origin === previewOrigin;
/** The stage badge's words ("Local", "Preview"), from the Worker's stage; production shows none. */
const stageBadge: Promise<string | null> = fetch('/api/stage')
  .then((r) => (r.ok ? r.json() : null))
  .then(
    (s: { stage: string; label: string } | null) =>
      s && s.stage !== 'prod' ? s.label : preview ? stageLabel.preview : null,
    () => (preview ? stageLabel.preview : null),
  );
/** Ask AI's empty state when the app names no suggestions of its own. */
const defaultSuggestions = (nav: ShellPage[]) => [
  `Add a chart to ${nav[0]?.title ?? 'the first page'}`,
  `Add a column to ${nav[1]?.title ?? nav[0]?.title ?? 'a list'}`,
  'Make this assistant compact',
];
const finished = ['live', 'failed', 'discarded'];
const status: Record<string, string> = {
  queued: 'Waiting for the watcher…',
  editing: 'Claude is making the change and building it…',
  preview: 'New version ready. Flip Current | New below.',
  approved: 'Publishing…',
  publishing: 'Publishing…',
  live: 'Published.',
  failed: 'Change failed',
  discarded: 'Discarded.',
};
/** A palette record's field as text: calendar dates (`YYYY-MM-DD`) read as `Dec 14, 2026`. */
const showField = (value: unknown) =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? formatTexoValue(value, 'date')
    : String(value ?? '');
/** Below this width the sidebar is a drawer; below `compactQuery` it starts as icons. */
const drawerQuery = '(max-width: 48em)';
const compactQuery = '(max-width: 75em)';

/** The content surface that scrolls (not the window); navigation scrolls it to the top. */
let scroller: HTMLElement | null = null;
/** The page title a page set with `usePageTitle`, for the breadcrumbs. */
let titleListener: (title: string | null) => void = () => {};
/** The page URL every layer routes on; pages navigate to same-origin paths only. */
const routeListeners = new Set<() => void>();
/** The paths opened since the page loaded, newest first: a link to a detail page opens the record last seen there. */
const visited = [location.pathname];
const routeChanged = () => {
  const seen = visited.indexOf(location.pathname);
  if (seen >= 0) visited.splice(seen, 1);
  visited.unshift(location.pathname);
  visited.length = Math.min(visited.length, 20);
  routeListeners.forEach((l) => l());
};
addEventListener('popstate', routeChanged);
const router: Router = {
  path: () => location.pathname,
  search: () => location.search,
  subscribe(listener) {
    routeListeners.add(listener);
    return () => {
      routeListeners.delete(listener);
    };
  },
  navigate(to, options) {
    if (!to.startsWith('/') || to.startsWith('//'))
      throw Error(
        `Navigate to a path like /orders/3, not ${JSON.stringify(to)}`,
      );
    if (to === location.pathname + location.search) return;
    history[options?.replace ? 'replaceState' : 'pushState'](null, '', to);
    if (!options?.replace) scroller?.scrollTo(0, 0);
    routeChanged();
  },
  title: (title) => titleListener(title),
};
const loaded = new Map<string, Promise<Layer>>();
function load(url: string) {
  let mod = loaded.get(url);
  if (!mod) {
    mod = import(/* @vite-ignore */ url) as Promise<Layer>;
    loaded.set(url, mod);
    mod.catch(() => loaded.delete(url));
  }
  return mod;
}
/** Turns on the stylesheet of the build on screen when it is not the shell's own (a preview or kept build), and off
 *  the ones added for other builds, so a version that uses components the current build does not is styled. */
function showStyles(href: string | undefined) {
  const links = [
    ...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
  ];
  const own =
    !href ||
    links.some((l) => l.dataset.layer === undefined && l.href === href);
  let link = own ? undefined : links.find((l) => l.href === href);
  if (!own && !link) {
    link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href!;
    link.dataset.layer = '';
    document.head.append(link);
  }
  for (const l of document.querySelectorAll<HTMLLinkElement>(
    'link[data-layer]',
  ))
    l.disabled = l !== link;
}
async function api<T>(user: UserId, path: string, body?: object): Promise<T> {
  const res = await fetch('/api/' + path, {
    method: body ? 'POST' : 'GET',
    body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', 'X-User': user },
  });
  if (!res.ok) throw Error(await res.text());
  return res.json();
}
/** Typing pause before the palette asks the server for records. */
const searchDelay = 150;

/** The last theme the shell showed for a user (with their light/dark choice), so a reload paints in it before the
 *  layer loads. */
const themeKey = (user: UserId) => 'texo:theme:' + user;
const schemeKey = (user: UserId) => 'texo:scheme:' + user;
function savedTheme(user: UserId | null): TexoTokens | undefined {
  if (!user) return undefined;
  try {
    const parsed = parseTokens(
      JSON.parse(localStorage.getItem(themeKey(user)) ?? 'null'),
    );
    const scheme = JSON.parse(localStorage.getItem(schemeKey(user)) ?? 'null');
    if (!parsed.ok) return undefined;
    return scheme === 'light' || scheme === 'dark'
      ? { ...parsed.tokens, colorScheme: scheme }
      : parsed.tokens;
  } catch {
    return undefined;
  }
}

/** A tiny store for the viewer's light/dark choice, read by every layer root. */
function createAppearance(initial: TexoColorScheme | null) {
  let value = initial;
  const listeners = new Set<() => void>();
  const store: Appearance & { set(scheme: TexoColorScheme | null): void } = {
    scheme: () => value,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    set(scheme) {
      if (scheme === value) return;
      value = scheme;
      listeners.forEach((l) => l());
    },
  };
  return store;
}

/** Mounts one layer build; a new url swaps the page in place. While `hold` (comparing), the box keeps the
 *  tallest height seen so a shorter version cannot clamp the scroll position. */
function LayerPage({
  url,
  hold,
  ctx,
}: {
  url: string;
  hold: boolean;
  ctx: Ctx;
}) {
  const box = useRef<HTMLDivElement>(null);
  const holding = useRef(hold);
  holding.current = hold;
  const context = useRef(ctx);
  context.current = ctx;
  const unmount = useRef<(() => void) | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let stale = false;
    load(url).then(
      (mod) => {
        if (stale) return;
        const el = box.current!,
          y = scroller?.scrollTop ?? 0;
        el.style.minHeight = el.offsetHeight + 'px';
        showStyles(mod.styles);
        unmount.current?.();
        unmount.current = mod.mount(el, context.current);
        scroller?.scrollTo(0, y);
        if (!holding.current)
          requestAnimationFrame(() => {
            el.style.minHeight = '';
          });
        setError('');
      },
      (e) => {
        if (!stale) setError(String(e));
      },
    );
    return () => {
      stale = true;
    };
  }, [url]);
  useEffect(() => {
    if (!hold) box.current!.style.minHeight = '';
  }, [hold]);
  useEffect(() => () => unmount.current?.(), []);
  return (
    <>
      {error && (
        <Alert color="red" title="Could not load this version" m="xl">
          {error}
        </Alert>
      )}
      <div ref={box} />
    </>
  );
}

function Login({ onPick }: { onPick(u: UserId): void }) {
  return (
    <div className={classes.root}>
      <Paper
        withBorder
        radius="lg"
        p="xl"
        w="26rem"
        maw="calc(100vw - 2rem)"
        m="auto"
      >
        <Stack gap="xl">
          <Stack gap="2xs">
            <Title order={3}>Sign in to {app.title}</Title>
            <Text size="sm" c="dimmed">
              {app.description}
            </Text>
          </Stack>
          <Stack gap={0} role="list" aria-label="People">
            {Object.keys(users).map((id) => (
              <UnstyledButton
                key={id}
                role="listitem"
                className={classes.accountButton}
                p="xs"
                onClick={() => onPick(id)}
              >
                <Group gap="sm" wrap="nowrap">
                  <Avatar radius="xl" color="initials" name={users[id]!.name} />
                  <div className={classes.accountText}>
                    <Text size="sm" fw={500}>
                      {users[id]!.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {users[id]!.title}
                    </Text>
                  </div>
                  <IconChevronRight size={16} stroke={1.5} aria-hidden />
                </Group>
              </UnstyledButton>
            ))}
          </Stack>
          <Text size="xs" c="dimmed">
            Demo sign-in. Everyone shares the same data; each person gets their
            own layer of the app.
          </Text>
        </Stack>
      </Paper>
    </div>
  );
}

function Shell({
  user,
  signIn,
  signOut,
}: {
  user: UserId;
  signIn(id: UserId): void;
  signOut(): void;
}) {
  const me = users[user]!;
  const key = 'change:' + user;
  const [pages, setPages] = useState<ShellPage[]>([]);
  const [current, setCurrent] = useState(`/u/${user}.js`);
  const [compare, setCompare] = useState<Compare | null>(null);
  const [showOther, setShowOther] = useState(false);
  const [jobId, setJobId] = useState<string | null>(localStorage.getItem(key));
  const [job, setJob] = useState<Job | null>(null);
  const [poke, setPoke] = useState(0);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  // Ask AI: a side panel when wide (open in any state but `closed`), a bottom sheet with snaps when narrow.
  const [sheet, setSheet] = useState<SheetState>('closed');
  const toSheet = (event: SheetEvent) => setSheet((s) => nextSheet(s, event));
  const assistantOpen = sheet !== 'closed';
  /** The peek bar's height: the page keeps its end clear of it. */
  const [barHeight, setBarHeight] = useState(0);
  const narrow = useMediaQuery(narrowQuery, false, {
    getInitialValueInEffect: false,
  });
  const drawer = useMediaQuery(drawerQuery, false, {
    getInitialValueInEffect: false,
  });
  const compact = useMediaQuery(compactQuery, false, {
    getInitialValueInEffect: false,
  });
  const [collapsedChoice, setCollapsedChoice] = useLocalStorage<boolean | null>(
    { key: 'texo:sidebar-collapsed', defaultValue: null },
  );
  const collapsed = !drawer && (collapsedChoice ?? compact);
  const [menuOpen, setMenuOpen] = useState(false);
  const [panelWidth, setPanelWidth] = usePanelWidth();
  const conversation = useConversation(user);
  const toggle = useRef<HTMLButtonElement>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [layers, setLayers] = useState<Overrides>({});
  const [layerTokens, setLayerTokens] = useState<TexoTokens>();
  const [schemeChoice, setSchemeChoice] =
    useLocalStorage<TexoColorScheme | null>({
      key: schemeKey(user),
      defaultValue: null,
      getInitialValueInEffect: false,
    });
  const appearance = useMemo(() => createAppearance(schemeChoice), []);
  const theme = useTexoTheme();
  const scheme = theme.config.colorScheme;
  const path = useSyncExternalStore(router.subscribe, router.path);
  const [pageTitle, setPageTitle] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  /** The palette's records for `q`, found by the server in the viewer's scope (`GET /api/search`). */
  const [found, setFound] = useState<{
    q: string;
    rows: SearchFound;
  } | null>(null);
  const toast = useRef<string | null>(null);
  const [stage, setStage] = useState(preview ? stageLabel.preview : null);

  useEffect(() => {
    titleListener = setPageTitle;
    stageBadge.then(setStage);
  }, []);
  useEffect(() => {
    fetch('/layers.json')
      .then((r) => r.json())
      .then(
        (l) => setLayers(l.overrides),
        () => {},
      );
  }, [current]);
  const shown = showOther && compare ? compare.url : current;
  // The frame follows the version on screen: its pages for the nav, its theme for the chrome.
  useEffect(() => {
    load(shown).then(
      (mod) => {
        setPages(mod.pages ?? []);
        if (mod.tokens) setLayerTokens(mod.tokens);
      },
      () => {},
    );
  }, [shown]);
  useEffect(() => {
    appearance.set(schemeChoice);
    if (!layerTokens) return;
    const next = schemeChoice
      ? { ...layerTokens, colorScheme: schemeChoice }
      : layerTokens;
    theme.setTokens((t) =>
      JSON.stringify(t) === JSON.stringify(next) ? t : next,
    );
    if (shown === current)
      localStorage.setItem(themeKey(user), JSON.stringify(layerTokens));
  }, [layerTokens, schemeChoice]);

  useEffect(() => {
    if (!jobId || preview) return;
    let stop = false,
      timer = 0;
    const tick = async () => {
      try {
        const next = await api<Job>(user, jobId);
        if (stop) return;
        setJob(next);
        if (next.state === 'preview') {
          // Each round of a draft is a new build (the cloud preview stage keeps one URL).
          const round =
            conversation.messages.findLast((m) => m.change?.id === next.id)
              ?.change?.rounds.length ?? 0;
          const url = `${next.url || previewOrigin}/u/${user}.js?v=${next.id}${round > 1 ? '.' + round : ''}`;
          await load(url);
          if (!stop)
            setCompare((c) => (c?.url === url ? c : { label: 'New', url }));
          return;
        }
        if (!finished.includes(next.state)) {
          timer = window.setTimeout(tick, 1200);
          return;
        }
        localStorage.removeItem(key);
        setJobId(null);
        if (next.state === 'live') {
          setCurrent(`/u/${user}.js?v=${next.id}`);
          setVersions(null);
        }
        setCompare(null);
        setShowOther(false);
      } catch (e) {
        if (!stop) setNote((e as Error).message);
      }
    };
    tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [jobId, poke]);

  useEffect(() => {
    if (historyOpen && !versions)
      api<Version[]>(user, 'versions?layer=' + user).then(setVersions, (e) =>
        setNote(e.message),
      );
  }, [historyOpen, versions]);

  /** Starts a change (`new`, `restore`, `promote`) or moves one (`<id>` with an action); throws the API's refusal. */
  async function start(path: string, body: object) {
    setBusy(true);
    setNote('');
    try {
      const { id } = await api<{ id: string }>(user, path, body);
      localStorage.setItem(key, id);
      setJobId(id);
      setPoke((p) => p + 1);
      return id;
    } finally {
      setBusy(false);
    }
  }
  const act = (path: string, body: object) =>
    start(path, body).catch((e) => setNote((e as Error).message));
  // A change the assistant started (or one started on another device): follow it for Current | New.
  const asking = conversation.change;
  useEffect(() => {
    if (!asking || asking.id === jobId || preview) return;
    localStorage.setItem(key, asking.id);
    setJobId(asking.id);
    setPoke((p) => p + 1);
  }, [asking?.id]);
  // A draft refined in the chat leaves preview and comes back with a new round: follow it again.
  useEffect(() => {
    if (asking && asking.id === jobId) setPoke((p) => p + 1);
  }, [asking?.state]);
  const active = job && jobId === job.id ? job : null;
  const publishing =
    !!active && ['approved', 'publishing'].includes(active.state);
  const asked = new Set(conversation.messages.map((m) => m.change?.id));
  // Changes asked in the chat report there; a toast covers Restore, Team default and refusals.
  const failed = !!note || !!conversation.error || job?.state === 'failed';
  const message =
    note ||
    conversation.error ||
    (job &&
      !asked.has(job.id) &&
      (job.state === 'failed'
        ? `${status.failed}: ${job.error ? failureOf(job.error).text : 'check the watcher log'}`
        : status[job.state]));
  useEffect(() => {
    if (!message) return;
    const working = !failed && !finished.includes(job?.state ?? '');
    const shape = {
      message,
      color: failed ? 'red' : undefined,
      loading: working,
      autoClose: working ? false : 5000,
      withCloseButton: true,
    } as const;
    if (toast.current) notifications.update({ id: toast.current, ...shape });
    else toast.current = notifications.show(shape);
    if (!working) toast.current = null;
  }, [message]);

  const promotable = Object.keys(layers).flatMap((u) =>
    (layers[u] ?? []).map((page) => ({ u, page })),
  );
  const nav = pages.filter((p) => p.nav);
  const publish = () => {
    if (active?.state === 'preview' && !busy)
      act(active.id, { action: 'approve' });
  };
  const discard = () => {
    if (active?.state === 'preview' && !busy)
      act(active.id, { action: 'discard' });
  };
  const send = (text: string) => {
    if (text.trim() && !conversation.thinking) conversation.send(text.trim());
  };
  // A link to a detail page opens the record the user is on or last saw there, else its list.
  const messages = conversation.messages.map((m) =>
    m.link
      ? { ...m, link: openable(m.link, path, visited, pages) ?? undefined }
      : m,
  );
  const chat: AssistantProps = {
    name: app.assistant?.name ?? 'Assistant',
    messages,
    thinking: conversation.thinking,
    question: conversation.question,
    job: active && { id: active.id, state: active.state, error: active.error },
    suggestions: [
      ...(users[user]!.suggestions ??
        app.suggestions ??
        defaultSuggestions(nav)),
    ],
    send,
    reply(reply) {
      if (reply.act === 'publish') publish();
      else if (reply.act === 'discard') discard();
      else if (reply.act === 'refine')
        document
          .querySelector<HTMLTextAreaElement>('[aria-label="Ask AI"] textarea')
          ?.focus();
      else if (reply.send) send(reply.send);
    },
    publish,
    discard,
    back(round) {
      if (active?.state === 'preview') conversation.back(active.id, round);
    },
    open(to) {
      router.navigate(to);
      toSheet('page.opened');
    },
    confirm: conversation.confirm,
    cancel: conversation.cancel,
  };
  const closeAssistant = () => {
    toSheet('sheet.close');
    toggle.current?.focus();
  };
  const toggleAssistant = () =>
    assistantOpen ? closeAssistant() : toSheet('sheet.open');

  // While a change runs (a round, a publish) and once its preview is ready, the sheet drops to peek so the page shows.
  const changeRunning =
    !!asking && !['preview', ...finished].includes(asking.state);
  useEffect(() => {
    if (changeRunning) toSheet('change.started');
  }, [changeRunning, asking?.id]);
  useEffect(() => {
    if (compare?.label === 'New') toSheet('change.ready');
  }, [compare?.url]);
  // A change takes the user to its page: a ready round's preview opens there as New, a publish lands there. History
  // from before this page load never moves the page.
  const handled = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!conversation.loaded) return;
    handled.current ??= new Set(conversation.messages.map((m) => m.id));
    const follow = changeToFollow(conversation.messages, handled.current);
    // Once the build it shows in is on screen: the round's preview, or the published version.
    if (
      !follow ||
      !(follow.preview ? compare?.url : current)?.endsWith(follow.build)
    )
      return;
    handled.current.add(follow.id);
    const link = openable(follow.link, router.path(), visited, pages);
    if (link) router.navigate(link.to);
    if (follow.preview) setShowOther(true);
  }, [conversation.messages, compare?.url, current]);
  const toggleSidebar = () =>
    drawer ? setMenuOpen((o) => !o) : setCollapsedChoice(!collapsed);
  const toggleScheme = () =>
    setSchemeChoice(scheme === 'dark' ? 'light' : 'dark');

  useHotkeys([
    {
      id: 'assistant',
      keys: 'mod+j',
      run: toggleAssistant,
      when: () => !preview,
      inInputs: true,
    },
    { id: 'sidebar', keys: 'mod+b', run: toggleSidebar, inInputs: true },
    { id: 'scheme', keys: 'mod+shift+l', run: toggleScheme, inInputs: true },
  ]);

  // Breadcrumbs: the nav page the URL belongs to, then the page itself (a record's own name when it set one).
  const match = matchRoute(pages, path);
  const section = activeNav(pages, path);
  const crumbs = [
    ...(section ? [{ title: section.title, path: section.path }] : []),
    ...(match && match.route !== section
      ? [{ title: pageTitle ?? match.route.title }]
      : []),
  ];
  useEffect(() => {
    document.title = [...crumbs.map((c) => c.title).reverse(), app.title].join(
      ' · ',
    );
  });

  const searchText = query.trim();
  useEffect(() => {
    if (!searchText || !app.search?.length) return;
    let live = true;
    const timer = setTimeout(
      () =>
        api<SearchFound>(
          user,
          'search?' + new URLSearchParams({ q: searchText }),
        ).then(
          (rows) => live && setFound({ q: searchText, rows }),
          (e) => {
            if (!live) return;
            setNote((e as Error).message);
            setFound({ q: searchText, rows: {} });
          },
        ),
      searchDelay,
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [searchText]);
  const records = found?.q === searchText ? found.rows : null;
  const go = (to: string) => router.navigate(to);
  const others = Object.keys(users).filter((id) => id !== user);
  const palette: PaletteGroup[] = [
    {
      label: 'Pages',
      items: nav
        .filter((p) => matches(query, p.title))
        .map((p) => ({
          id: 'page:' + p.path,
          label: p.title,
          icon: pageIcon(p),
          run: () => go(p.path),
        })),
    },
    ...(searchText && records
      ? recordGroups(app.search ?? [], records, searchText, showField).map(
          (g) => ({
            label: g.label,
            items: g.items.map(({ to, all, ...item }) => ({
              ...item,
              icon: all && <IconList size={16} stroke={1.75} />,
              run: () => go(to),
            })),
          }),
        )
      : []),
    {
      label: 'Actions',
      items: [
        ...(!preview
          ? [
              {
                id: 'ask',
                label: 'Ask AI for a change',
                icon: <IconSparkles size={16} stroke={1.75} />,
                keys: 'mod+j',
                run: () => toSheet('sheet.open'),
              },
              {
                id: 'history',
                label: 'Show version history',
                icon: <IconHistory size={16} stroke={1.75} />,
                run: () => setHistoryOpen(true),
              },
            ]
          : []),
        {
          id: 'scheme',
          label:
            scheme === 'dark'
              ? 'Switch to light theme'
              : 'Switch to dark theme',
          icon:
            scheme === 'dark' ? (
              <IconSun size={16} stroke={1.75} />
            ) : (
              <IconMoon size={16} stroke={1.75} />
            ),
          keys: 'mod+shift+l',
          run: toggleScheme,
        },
        ...(!drawer
          ? [
              {
                id: 'sidebar',
                label: collapsed ? 'Expand sidebar' : 'Collapse sidebar',
                icon: <IconLayoutSidebarLeftCollapse size={16} stroke={1.75} />,
                keys: 'mod+b',
                run: toggleSidebar,
              },
            ]
          : []),
        ...others.map((id) => ({
          id: 'user:' + id,
          label: `Switch to ${users[id]!.name}`,
          hint: users[id]!.title,
          icon: <IconUser size={16} stroke={1.75} />,
          run: () => signIn(id),
        })),
        {
          id: 'signout',
          label: 'Sign out',
          icon: <IconLogout size={16} stroke={1.75} />,
          run: signOut,
        },
      ].filter((a) => matches(query, a.label)),
    },
  ];

  const account = (
    <AccountMenu
      me={{ id: user, name: me.name, title: me.title }}
      others={others.map((id) => ({ id, ...users[id]! }))}
      collapsed={collapsed}
      scheme={scheme}
      overridden={schemeChoice !== null}
      onScheme={setSchemeChoice}
      onSwitch={signIn}
      onSignOut={signOut}
      admin={
        me.role === 'admin' && !preview ? (
          <TeamDefaultItems
            disabled={!!jobId}
            items={promotable.map(({ u, page }) => ({
              key: u + page.file,
              label: `${users[u]?.name}'s ${page.title}`,
              onClick: () => act('promote', { from: u, page: page.file }),
            }))}
          />
        ) : undefined
      }
    />
  );
  // On a narrow screen the open sheet's peek bar holds Current | New and Publish, so they stay reachable at peek.
  const sheetShown = narrow && assistantOpen && !preview;
  const compareControls = compare && (
    <Group gap="xs" wrap={sheetShown ? 'wrap' : 'nowrap'}>
      <SegmentedControl
        radius="xl"
        data={['Current', compare.label]}
        value={showOther ? compare.label : 'Current'}
        onChange={(value) => setShowOther(value !== 'Current')}
      />
      {compare.label === 'New' ? (
        <>
          <Button
            radius="xl"
            leftSection={<IconCheck size={16} />}
            loading={busy || job?.state === 'revising'}
            onClick={() => act(job!.id, { action: 'approve' })}
          >
            Publish
          </Button>
          <Button
            radius="xl"
            variant="default"
            disabled={busy || job?.state === 'revising'}
            onClick={() => act(job!.id, { action: 'discard' })}
          >
            Discard
          </Button>
        </>
      ) : (
        <>
          <Button
            radius="xl"
            leftSection={<IconArrowBackUp size={16} />}
            loading={busy}
            onClick={() => act('restore', { n: compare.version!.n })}
          >
            Restore
          </Button>
          <CloseButton
            radius="xl"
            aria-label="Close comparison"
            onClick={() => {
              setCompare(null);
              setShowOther(false);
            }}
          />
        </>
      )}
    </Group>
  );
  const assistantChat = (
    <AssistantChat
      url={shown}
      user={user}
      load={load}
      chat={chat}
      appearance={appearance}
    />
  );
  const sidebar = (inDrawer: boolean) => (
    <Sidebar
      title={app.title}
      pages={pages}
      active={section?.path}
      router={router}
      collapsed={inDrawer ? false : collapsed}
      onNavigate={inDrawer ? () => setMenuOpen(false) : undefined}
      account={account}
    />
  );

  return (
    <div className={classes.root}>
      <aside
        className={classes.sidebar}
        data-collapsed={collapsed || undefined}
        aria-label="Sidebar"
      >
        {sidebar(false)}
      </aside>
      <Drawer
        opened={drawer && menuOpen}
        onClose={() => setMenuOpen(false)}
        position="left"
        size="17rem"
        withCloseButton={false}
        padding={0}
        aria-label="Menu"
        classNames={{
          content: classes.drawerContent,
          body: classes.drawerBody,
        }}
      >
        {sidebar(true)}
      </Drawer>
      <div className={classes.panel}>
        <TopBar
          crumbs={crumbs}
          router={router}
          narrow={drawer}
          collapsed={collapsed}
          onSidebar={toggleSidebar}
          stage={stage}
          onHistory={preview ? undefined : () => setHistoryOpen(true)}
          assistant={
            preview
              ? undefined
              : { open: assistantOpen, toggle: toggleAssistant, ref: toggle }
          }
        />
        <div className={classes.body}>
          <div className={classes.main}>
            <main
              className={classes.scroll}
              ref={(el) => {
                scroller = el;
              }}
              style={
                sheetShown
                  ? { paddingBottom: barHeight || undefined }
                  : undefined
              }
            >
              <LayerPage
                url={shown}
                hold={!!compare}
                ctx={{ user, router, tab: '', onTab() {}, appearance }}
              />
            </main>
            {(compare || publishing) && !sheetShown && (
              <Paper
                className={classes.compare}
                withBorder
                shadow="md"
                radius="xl"
                p={6}
              >
                {publishing ? (
                  <Group gap="sm" px="sm" py={4}>
                    <Loader size="sm" />
                    <Text size="sm">Publishing…</Text>
                  </Group>
                ) : (
                  compareControls
                )}
              </Paper>
            )}
          </div>
          {!preview &&
            (narrow ? (
              <AssistantSheet
                snap={sheet}
                onSnap={(event) =>
                  event === 'sheet.close' ? closeAssistant() : toSheet(event)
                }
                line={peekLine({
                  name: chat.name,
                  messages: conversation.messages,
                  thinking: conversation.thinking,
                  change: conversation.change,
                })}
                controls={!publishing && compareControls}
                onBarHeight={setBarHeight}
              >
                {assistantChat}
              </AssistantSheet>
            ) : (
              <AssistantFrame
                opened={assistantOpen}
                width={panelWidth}
                onWidth={setPanelWidth}
                onClose={closeAssistant}
              >
                {assistantChat}
              </AssistantFrame>
            ))}
        </div>
      </div>

      <Palette
        query={query}
        onQuery={setQuery}
        groups={palette}
        loading={!!searchText && !!app.search?.length && !records}
      />

      <Drawer
        opened={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title={
          <Stack gap={0}>
            <Text fw={600} size="sm">
              History
            </Text>
            <Text size="xs" c="dimmed">
              {me.name}'s layer and the team default
            </Text>
          </Stack>
        }
        position="right"
        size="sm"
      >
        {!versions ? (
          <Loader size="sm" type="dots" />
        ) : (
          <Timeline active={0} bulletSize={12} lineWidth={1}>
            {versions.map((v) => {
              const live = versions.find((o) => o.layer === v.layer) === v;
              return (
                <Timeline.Item
                  key={v.n}
                  title={
                    <Group gap="xs">
                      <Text size="sm" fw={500}>
                        {v.layer === 'base'
                          ? 'Team default'
                          : me.name + "'s layer"}{' '}
                        v{v.n}
                      </Text>
                      {live && (
                        <Badge size="xs" variant="light">
                          Live
                        </Badge>
                      )}
                    </Group>
                  }
                >
                  <Text size="sm">{v.prompt}</Text>
                  <Text size="xs" c="dimmed">
                    {v.who} ·{' '}
                    {new Date(v.at).toLocaleString([], {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </Text>
                  {!live && (v.layer === user || me.role === 'admin') && (
                    <Button
                      size="compact-xs"
                      variant="default"
                      mt="xs"
                      disabled={!!jobId}
                      onClick={() => {
                        setCompare({
                          label: 'Old',
                          url: `/v/${v.build}/u/${user}.js`,
                          version: v,
                        });
                        setShowOther(true);
                        setHistoryOpen(false);
                      }}
                    >
                      Compare
                    </Button>
                  )}
                </Timeline.Item>
              );
            })}
          </Timeline>
        )}
      </Drawer>
    </div>
  );
}

function App() {
  const [user, setUser] = useState<UserId | null>(() => {
    const u = localStorage.getItem('user');
    return isUser(app, u) ? u : null;
  });
  const signIn = (u: UserId) => {
    localStorage.setItem('user', u);
    setUser(u);
  };
  return (
    <TexoThemeProvider key={user ?? ''} tokens={savedTheme(user)}>
      {user ? (
        <Shell
          user={user}
          signIn={signIn}
          signOut={() => {
            localStorage.removeItem('user');
            setUser(null);
          }}
        />
      ) : (
        <Login onPick={signIn} />
      )}
    </TexoThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
