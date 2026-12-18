// Platform shell: user picker, the Ask AI panel (assistant.tsx), Current | New/Old toggle, History and Promote. The
// user's layer (/u/<id>.js) is loaded as a separate module so prod, preview and kept builds can be swapped in place.
// The shell owns the URL (History API): the layer on screen routes it to its pages, so Current | New keeps the page.
import '@mantine/core/styles.css';
import '@mantine/charts/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';
import '@mantine/dropzone/styles.css';
import '@mantine/carousel/styles.css';
import '@mantine/code-highlight/styles.css';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Affix,
  Alert,
  Badge,
  Button,
  Card,
  CloseButton,
  Container,
  Drawer,
  Group,
  Loader,
  Menu,
  Paper,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Text,
  Timeline,
  Title,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { TexoThemeProvider } from '@texo/ui';
import {
  IconArrowBackUp,
  IconCheck,
  IconHistory,
  IconSparkles,
  IconUserCircle,
  IconUsersGroup,
} from '@tabler/icons-react';
import app from 'texo:app';
import { isUser, origin } from '../app';
import type { AssistantProps, ChangeState } from '../assistant';
import {
  AssistantChat,
  AssistantFrame,
  narrowQuery,
  useConversation,
  usePanelWidth,
  type ChatLayer,
} from './assistant';
import classes from './assistant.module.css';
import type { Overrides } from '../build';
import type { Page } from '../pages';
import type { Router } from '../router';
import type { Ctx } from './layer';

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
/** A layer module; `styles` is its build's stylesheet. */
type Layer = ChatLayer & {
  mount(el: HTMLElement, ctx: Ctx): () => void;
  styles?: string;
  pages?: Omit<Page, 'file'>[];
};
type Compare = { label: 'New' | 'Old'; url: string; version?: Version };

type UserId = string;
const users = app.users;
const previewOrigin = origin(app, 'preview');
const preview = location.origin === previewOrigin;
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
/** The page URL every layer routes on; pages navigate to same-origin paths only. */
const routeListeners = new Set<() => void>();
const routeChanged = () => routeListeners.forEach((l) => l());
addEventListener('popstate', routeChanged);
const router: Router = {
  path: () => location.pathname,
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
    if (!options?.replace) scrollTo(0, 0);
    routeChanged();
  },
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
          y = scrollY;
        el.style.minHeight = el.offsetHeight + 'px';
        showStyles(mod.styles);
        unmount.current?.();
        unmount.current = mod.mount(el, context.current);
        scrollTo(0, y);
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
        <Container size="md" py="md">
          <Alert color="red" title="Could not load this version">
            {error}
          </Alert>
        </Container>
      )}
      <div ref={box} />
    </>
  );
}

function Login({ onPick }: { onPick(u: UserId): void }) {
  return (
    <Container size="sm" py={80}>
      <Stack>
        <Stack gap="2xs">
          <Title order={2}>{app.title}</Title>
          <Text c="dimmed">
            {app.description} Demo sign-in: pick who you are. Everyone shares
            the same data; each person gets their own layer of the app.
          </Text>
        </Stack>
        <SimpleGrid cols={2}>
          {Object.keys(users).map((id) => (
            <Card key={id} withBorder padding="lg">
              <Group>
                <IconUserCircle size={32} />
                <div>
                  <Text fw={700}>{users[id]!.name}</Text>
                  <Text size="sm" c="dimmed">
                    {users[id]!.title}
                  </Text>
                </div>
              </Group>
              <Button mt="md" onClick={() => onPick(id)}>
                Sign in as {users[id]!.name}
              </Button>
            </Card>
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  );
}

function Shell({ user, signOut }: { user: UserId; signOut(): void }) {
  const me = users[user]!;
  const key = 'change:' + user;
  const [titles, setTitles] = useState<string[]>([]);
  const [current, setCurrent] = useState(`/u/${user}.js`);
  const [compare, setCompare] = useState<Compare | null>(null);
  const [showOther, setShowOther] = useState(false);
  const [jobId, setJobId] = useState<string | null>(localStorage.getItem(key));
  const [job, setJob] = useState<Job | null>(null);
  const [poke, setPoke] = useState(0);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const narrow = useMediaQuery(narrowQuery, false, {
    getInitialValueInEffect: false,
  });
  const [panelWidth, setPanelWidth] = usePanelWidth();
  const conversation = useConversation(user);
  const toggle = useRef<HTMLButtonElement>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [layers, setLayers] = useState<Overrides>({});

  useEffect(() => {
    fetch('/layers.json')
      .then((r) => r.json())
      .then(
        (l) => setLayers(l.overrides),
        () => {},
      );
  }, [current]);
  useEffect(() => {
    load(current).then(
      (mod) =>
        setTitles((mod.pages ?? []).filter((p) => p.nav).map((p) => p.title)),
      () => {},
    );
  }, [current]);
  useEffect(() => {
    if (!jobId || preview) return;
    let stop = false,
      timer = 0;
    const tick = async () => {
      try {
        const next = await api<Job>(user, jobId);
        if (stop) return;
        setJob(next);
        conversation.track(next);
        if (next.state === 'preview') {
          const url = `${next.url ?? previewOrigin}/u/${user}.js?v=${next.id}`;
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
  const active = job && jobId === job.id ? job : null;
  const publishing =
    !!active && ['approved', 'publishing'].includes(active.state);
  const asked = new Set(conversation.messages.map((m) => m.change?.id));
  // Changes asked in the chat report there; the line under the header is for Restore, Team default and refusals.
  const message =
    note ||
    (job &&
      !asked.has(job.id) &&
      (job.state === 'failed'
        ? `${status.failed}: ${job.error ?? 'check the watcher log'}`
        : status[job.state]));
  const promotable = Object.keys(layers).flatMap((u) =>
    (layers[u] ?? []).map((page) => ({ u, page })),
  );
  const shown = showOther && compare ? compare.url : current;
  const chat: AssistantProps = {
    messages: conversation.messages,
    job: active && { id: active.id, state: active.state, error: active.error },
    suggestions: [
      `Add a chart to ${titles[0] ?? 'the first page'}`,
      `Add a detail page for each row of ${titles[1] ?? titles[0] ?? 'a list'}`,
      'Make this assistant compact',
    ],
    send(text) {
      const prompt = text.trim();
      if (!prompt || jobId || busy) return;
      const turn = conversation.ask(prompt);
      start('new', { prompt }).then(
        (id) => conversation.started(turn, id),
        (e) => conversation.refused(turn, (e as Error).message),
      );
    },
    publish() {
      if (active?.state === 'preview' && !busy)
        act(active.id, { action: 'approve' });
    },
    discard() {
      if (active?.state === 'preview' && !busy)
        act(active.id, { action: 'discard' });
    },
  };
  const closeAssistant = () => {
    setAssistantOpen(false);
    toggle.current?.focus();
  };

  return (
    <div className={classes.row}>
      <div className={classes.main}>
        <Container size="lg" pt="md">
          <Group justify="space-between">
            <Group gap="xs">
              <Text fw={800}>{app.title}</Text>
              <Badge variant="light" color={preview ? 'violet' : 'teal'}>
                {preview ? 'Preview' : 'Production'}
              </Badge>
            </Group>
            <Group gap="xs">
              {!preview && (
                <Button
                  ref={toggle}
                  variant={assistantOpen ? 'light' : 'default'}
                  size="xs"
                  leftSection={<IconSparkles size={16} />}
                  aria-expanded={assistantOpen}
                  onClick={() =>
                    assistantOpen ? closeAssistant() : setAssistantOpen(true)
                  }
                >
                  Ask AI
                </Button>
              )}
              {me.role === 'admin' && !preview && (
                <Menu position="bottom-end">
                  <Menu.Target>
                    <Button
                      variant="default"
                      size="xs"
                      leftSection={<IconUsersGroup size={16} />}
                      disabled={!!jobId}
                    >
                      Team default
                    </Button>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Label>
                      Make a page everyone's default (each sees their own data)
                    </Menu.Label>
                    {promotable.length ? (
                      promotable.map(({ u, page }) => (
                        <Menu.Item
                          key={u + page.file}
                          onClick={() =>
                            act('promote', { from: u, page: page.file })
                          }
                        >
                          Make {users[u]?.name}'s {page.title} the team default
                        </Menu.Item>
                      ))
                    ) : (
                      <Menu.Item disabled>No personal pages yet</Menu.Item>
                    )}
                  </Menu.Dropdown>
                </Menu>
              )}
              {!preview && (
                <Button
                  variant="default"
                  size="xs"
                  leftSection={<IconHistory size={16} />}
                  onClick={() => setHistoryOpen(true)}
                >
                  History
                </Button>
              )}
              <Menu position="bottom-end">
                <Menu.Target>
                  <Button
                    variant="light"
                    size="xs"
                    leftSection={<IconUserCircle size={16} />}
                  >
                    {me.name} · {me.title}
                  </Button>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Item onClick={signOut}>Switch user</Menu.Item>
                </Menu.Dropdown>
              </Menu>
            </Group>
          </Group>
        </Container>
        {message && (
          <Container size="lg" pt="xs">
            <Text
              role="status"
              size="sm"
              c={job?.state === 'failed' || note ? 'red' : 'dimmed'}
            >
              {message}
            </Text>
          </Container>
        )}
        <LayerPage
          url={shown}
          hold={!!compare}
          ctx={{ user, router, tab: '', onTab() {} }}
        />
        <Container pb={120} />
      </div>
      {!preview && (
        <AssistantFrame
          opened={assistantOpen}
          narrow={narrow}
          width={panelWidth}
          onWidth={setPanelWidth}
          onClose={closeAssistant}
        >
          <AssistantChat url={shown} user={user} load={load} chat={chat} />
        </AssistantFrame>
      )}

      {(compare || publishing) && (
        <Affix
          position={{
            bottom: 20,
            left: 0,
            right: assistantOpen && !narrow ? panelWidth : 0,
          }}
          w="fit-content"
          mx="auto"
          zIndex={300}
        >
          <Paper shadow="lg" radius="xl" p={6}>
            {publishing ? (
              <Group gap="sm" px="sm" py={4}>
                <Loader size="sm" />
                <Text size="sm">Publishing…</Text>
              </Group>
            ) : (
              compare && (
                <Group gap="xs" wrap="nowrap">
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
                        loading={busy}
                        onClick={() => act(job!.id, { action: 'approve' })}
                      >
                        Publish
                      </Button>
                      <Button
                        radius="xl"
                        variant="default"
                        disabled={busy}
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
                        onClick={() =>
                          act('restore', { n: compare.version!.n })
                        }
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
              )
            )}
          </Paper>
        </Affix>
      )}

      <Drawer
        opened={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title={`History: ${me.name}'s layer and the team default`}
        position="right"
        size="sm"
      >
        {!versions ? (
          <Loader size="sm" />
        ) : (
          <Timeline active={0} bulletSize={20} lineWidth={2}>
            {versions.map((v) => {
              const live = versions.find((o) => o.layer === v.layer) === v;
              return (
                <Timeline.Item
                  key={v.n}
                  title={
                    <Group gap="xs">
                      {v.layer === 'base'
                        ? 'Team default'
                        : me.name + "'s layer"}{' '}
                      v{v.n}
                      {live && <Badge size="sm">Live</Badge>}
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
                      variant="light"
                      mt={6}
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
  if (!user)
    return (
      <Login
        onPick={(u) => {
          localStorage.setItem('user', u);
          setUser(u);
        }}
      />
    );
  return (
    <Shell
      key={user}
      user={user}
      signOut={() => {
        localStorage.removeItem('user');
        setUser(null);
      }}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <TexoThemeProvider>
    <App />
  </TexoThemeProvider>,
);
