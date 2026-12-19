// Platform frame for one built layer (/u/<user>.js): the Texo theme from base/theme.json merged with
// users/<id>/theme.json (following the shell's light/dark choice), Mantine modals, and the page whose route matches the
// URL, under a quiet notice while a list on it was read only in part. The shell draws the nav, breadcrumbs and toasts
// around it. Pages come from users/<id>/ when present, else base/;
// the shell owns the URL (`ctx.router`). The layer's Assistant page renders the Ask AI chat in its own root, in the
// same theme, with props from the shell.
import {
  Component,
  useEffect,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Alert, Button, Container, Text } from '@mantine/core';
import {
  TEXO_DEFAULT_TOKENS,
  type TexoColorScheme,
  type TexoTokens,
} from '@texo/tokens';
import {
  TexoEmptyState,
  TexoSpecSlots,
  TexoThemeProvider,
  useTexoTheme,
  type TexoSpecData,
} from '@texo/ui';
import type { AssistantProps } from '../assistant';
import { setSession, truncatedReads } from '../client';
import { matchRoute, type Page } from '../pages';
import { RouteContext, type Router } from '../router';

/** The viewer's light/dark choice in the shell; null = the theme's own scheme. */
export type Appearance = {
  scheme(): TexoColorScheme | null;
  subscribe(listener: () => void): () => void;
};
/** `tab`/`onTab`: what builds from before page routes read (History and Compare can still load them). */
export type Ctx = {
  user: string;
  router: Router;
  tab: string;
  onTab(tab: string): void;
  appearance?: Appearance;
};
/** A page of the layer with its component and the specs of its slots (slot -> program). */
export type Route = Omit<Page, 'file'> & {
  Page: ComponentType;
  specs: Record<string, string>;
};
/** `onError`: the chat page threw while rendering; the shell then shows the base chat instead. */
export type AssistantCtx = {
  user: string;
  onError(error: unknown): void;
  appearance?: Appearance;
};
export type AssistantHandle = {
  render(props: AssistantProps): void;
  unmount(): void;
};

class Boundary extends Component<
  { children: ReactNode },
  { error: string | null }
> {
  state = { error: null as string | null };
  static getDerivedStateFromError(error: unknown) {
    return { error: String(error) };
  }
  render() {
    return this.state.error ? (
      <Alert color="red" title="This page failed to render">
        {this.state.error}
      </Alert>
    ) : (
      this.props.children
    );
  }
}

/** Renders nothing once the chat page threw, and reports it once. */
class ChatBoundary extends Component<
  { onError(error: unknown): void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    this.props.onError(error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** A layer's theme: its token files in layer order (base, then the user's) merged over Texo's default. */
export const layerTokens = (themes: TexoTokens[]): TexoTokens =>
  themes.reduce(
    (merged, layer) => ({ ...merged, ...layer }),
    TEXO_DEFAULT_TOKENS,
  );
const withScheme = (tokens: TexoTokens, scheme: TexoColorScheme | null) =>
  scheme ? { ...tokens, colorScheme: scheme } : tokens;
const noAppearance: Appearance = {
  scheme: () => null,
  subscribe: () => () => {},
};

/** Keeps a layer root's theme on the viewer's light/dark choice. */
function FollowScheme({
  tokens,
  appearance,
}: {
  tokens: TexoTokens;
  appearance: Appearance;
}) {
  const scheme = useSyncExternalStore(appearance.subscribe, appearance.scheme);
  const { setTokens } = useTexoTheme();
  useEffect(() => {
    const next = withScheme(tokens, scheme);
    setTokens((current) =>
      current.colorScheme === next.colorScheme ? current : next,
    );
  }, [scheme]);
  return null;
}

/** A quiet line per list on screen that stopped before every matching row (client.ts reads at most 50 pages). */
function TruncationNotice() {
  const reads = useSyncExternalStore(
    truncatedReads.subscribe,
    truncatedReads.current,
  );
  const lines = [
    ...new Set(
      reads.map(
        (r) =>
          `Showing the first ${r.read.toLocaleString()} of ${r.total.toLocaleString()} rows in ${r.table}; narrow the filters to see the rest.`,
      ),
    ),
  ];
  return lines.map((line) => (
    <Text key={line} size="xs" c="dimmed" mb="sm">
      {line}
    </Text>
  ));
}

/** The page for the current URL; `/` opens the first nav page; an unknown path says so. */
function Routes({
  routes,
  router,
  data,
}: {
  routes: Route[];
  router: Router;
  data: TexoSpecData;
}) {
  const path = useSyncExternalStore(router.subscribe, router.path);
  const match = matchRoute(routes, path);
  const home = routes.find((r) => r.nav)!;
  const root = !match && path === '/';
  useEffect(() => {
    if (root) router.navigate(home.path, { replace: true });
  }, [root]);
  return (
    <Container size="80rem" px={{ base: 'md', sm: 'xl' }} pt="xl" pb="xl">
      <TruncationNotice />
      {match ? (
        <Boundary key={path}>
          <RouteContext.Provider value={{ router, params: match.params }}>
            <TexoSpecSlots specs={match.route.specs} data={data}>
              <match.route.Page />
            </TexoSpecSlots>
          </RouteContext.Provider>
        </Boundary>
      ) : (
        !root && (
          <TexoEmptyState
            title="Page not found"
            description={`There is no page at ${path} in this version of the app.`}
            action={
              <Button
                variant="default"
                onClick={() => router.navigate(home.path)}
              >
                Go to {home.title}
              </Button>
            }
          />
        )
      )}
    </Container>
  );
}

/**
 * `routes`: the layer's pages in nav order. `themes` = the token files in layer order (base, then the user's); the
 * build has validated each with parseTokens. `data`: the app's data hooks, which page specs read through.
 */
export function mountLayer(
  el: HTMLElement,
  ctx: Ctx,
  routes: Route[],
  themes: TexoTokens[],
  data: TexoSpecData,
) {
  setSession(ctx.user);
  const tokens = layerTokens(themes);
  const appearance = ctx.appearance ?? noAppearance;
  const root = createRoot(el);
  flushSync(() =>
    root.render(
      <TexoThemeProvider
        tokens={withScheme(tokens, appearance.scheme())}
        notifications={false}
      >
        <FollowScheme tokens={tokens} appearance={appearance} />
        <Routes routes={routes} router={ctx.router} data={data} />
      </TexoThemeProvider>,
    ),
  );
  return () => root.unmount();
}

/** Mounts the layer's Assistant page; the shell calls `render` with fresh props whenever the conversation or job moves. */
export function mountAssistant(
  el: HTMLElement,
  ctx: AssistantCtx,
  Assistant: ComponentType<AssistantProps>,
  themes: TexoTokens[],
): AssistantHandle {
  setSession(ctx.user);
  const tokens = layerTokens(themes);
  const appearance = ctx.appearance ?? noAppearance;
  const root = createRoot(el);
  return {
    render: (props) =>
      root.render(
        <TexoThemeProvider
          tokens={withScheme(tokens, appearance.scheme())}
          notifications={false}
        >
          <FollowScheme tokens={tokens} appearance={appearance} />
          <ChatBoundary onError={ctx.onError}>
            <Assistant {...props} />
          </ChatBoundary>
        </TexoThemeProvider>,
      ),
    unmount: () => root.unmount(),
  };
}
