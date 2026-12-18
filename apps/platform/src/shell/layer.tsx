// Platform frame for one built layer (/u/<user>.js): the Texo theme from base/theme.json merged with
// users/<id>/theme.json, Mantine modals and notifications, the nav (the layer's nav pages, as tabs) and the page whose
// route matches the URL. Pages come from users/<id>/ when present, else base/; the shell owns the URL (`ctx.router`).
// The layer's Assistant page renders the Ask AI chat in its own root, in the same theme, with props from the shell.
import {
  Component,
  useEffect,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Alert, Container, Tabs } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { TEXO_DEFAULT_TOKENS, type TexoTokens } from '@texo/tokens';
import { TexoThemeProvider } from '@texo/ui';
import type { AssistantProps } from '../assistant';
import { setSession } from '../client';
import { activeNav, matchRoute, type Page } from '../pages';
import { linkClick, RouteContext, type Router } from '../router';

/** `tab`/`onTab`: what builds from before page routes read (History and Compare can still load them). */
export type Ctx = {
  user: string;
  router: Router;
  tab: string;
  onTab(tab: string): void;
};
/** A page of the layer with its component. */
export type Route = Omit<Page, 'file'> & { Page: ComponentType };
/** `onError`: the chat page threw while rendering; the shell then shows the base chat instead. */
export type AssistantCtx = { user: string; onError(error: unknown): void };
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
      <Container py="xl">
        <Alert color="red" title="This page failed to render">
          {this.state.error}
        </Alert>
      </Container>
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

const mergeTokens = (themes: TexoTokens[]): TexoTokens =>
  themes.reduce(
    (merged, layer) => ({ ...merged, ...layer }),
    TEXO_DEFAULT_TOKENS,
  );

/** The nav and the page for the current URL; `/` opens the first nav page; an unknown path says so. */
function Routes({ routes, router }: { routes: Route[]; router: Router }) {
  const path = useSyncExternalStore(router.subscribe, router.path);
  const match = matchRoute(routes, path);
  const nav = routes.filter((r) => r.nav);
  const home = !match && path === '/';
  useEffect(() => {
    if (home) router.navigate(nav[0]!.path, { replace: true });
  }, [home]);
  return (
    <Container size="lg" py="md">
      <Tabs value={activeNav(routes, path)?.path ?? null}>
        <Tabs.List mb="md" component="nav">
          {nav.map((r) => (
            <Tabs.Tab
              key={r.path}
              value={r.path}
              renderRoot={(props) => <a {...props} href={r.path} />}
              onClick={linkClick(router, r.path)}
            >
              {r.title}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>
      {match ? (
        <Boundary key={path}>
          <RouteContext.Provider value={{ router, params: match.params }}>
            <match.route.Page />
          </RouteContext.Provider>
        </Boundary>
      ) : (
        !home && (
          <Alert color="gray" title="Page not found">
            There is no page at {path} in this version of the app.
          </Alert>
        )
      )}
    </Container>
  );
}

/** `routes`: the layer's pages in nav order. `themes` = the token files in layer order (base, then the user's); the build has validated each with parseTokens. */
export function mountLayer(
  el: HTMLElement,
  ctx: Ctx,
  routes: Route[],
  themes: TexoTokens[],
) {
  setSession(ctx.user);
  const tokens = mergeTokens(themes);
  const root = createRoot(el);
  flushSync(() =>
    root.render(
      <TexoThemeProvider tokens={tokens}>
        <ModalsProvider>
          <Notifications position="top-right" />
          <Routes routes={routes} router={ctx.router} />
        </ModalsProvider>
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
  const tokens = mergeTokens(themes);
  const root = createRoot(el);
  return {
    render: (props) =>
      root.render(
        <TexoThemeProvider tokens={tokens}>
          <ChatBoundary onError={ctx.onError}>
            <Assistant {...props} />
          </ChatBoundary>
        </TexoThemeProvider>,
      ),
    unmount: () => root.unmount(),
  };
}
