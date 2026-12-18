// Page routing. The shell owns the URL (History API) and hands each mounted layer a `Router`; a page gets its route
// params, links and navigation through the hooks below, which the app's API module re-exports. Browser-safe.
import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { BaseAnchor, type BaseAnchorProps } from '@texo/ui';
import { fillPath } from './pages';

export type NavigateOptions = { replace?: boolean };
/**
 * What the shell gives a layer: the current path and query string (`?q=acme`, '' for none), change notifications,
 * navigation to a same-origin path and, from shells that show breadcrumbs, `title` for the page's own name (a record's).
 */
export type Router = {
  path(): string;
  search(): string;
  subscribe(listener: () => void): () => void;
  navigate(to: string, options?: NavigateOptions): void;
  title?(title: string | null): void;
};

type ParamName<P extends string> =
  P extends `${string}:${infer N}/${infer Rest}`
    ? N | ParamName<`/${Rest}`>
    : P extends `${string}:${infer N}`
      ? N
      : never;
/** The params of a path pattern: `PathParams<'/orders/:id'>` is `{id: string}`. */
export type PathParams<P extends string> = { [K in ParamName<P>]: string };
/** Values for the `:params` of `P`: required when it has any. */
type ParamValues<P extends string> = [ParamName<P>] extends [never]
  ? []
  : [params: Record<ParamName<P>, string | number>];

/** The route a page is rendered for; provided by the platform around each page. */
export const RouteContext = createContext<{
  router: Router;
  params: Record<string, string>;
} | null>(null);

function useRoute() {
  const route = useContext(RouteContext);
  if (!route) throw Error('Links and route params work only in pages');
  return route;
}

/** Click handler for a link to `path`: navigates in place on a plain left click; modified clicks open as the browser does. */
export const linkClick =
  (router: Router, path: string, options?: NavigateOptions) =>
  (event: MouseEvent<HTMLElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    router.navigate(path, options);
  };

/** The page's route params: `const { id } = useParams<'/orders/:id'>()`. Values are strings, as typed in the URL. */
export function useParams<P extends string = string>(): string extends P
  ? Record<string, string | undefined>
  : PathParams<P> {
  return useRoute().params as never;
}

/**
 * Names the page on screen in the breadcrumbs and the browser tab, e.g. a record's name on its detail page:
 * `usePageTitle(order ? 'Order ' + order.number : null)`. Null keeps the page's title from `pages.json`.
 */
export function usePageTitle(title: string | null | undefined) {
  const { router } = useRoute();
  useEffect(() => {
    if (!title) return;
    router.title?.(title);
    return () => router.title?.(null);
  }, [router, title]);
}

/**
 * One parameter of the page URL's query string, null when absent: on `/accounts?q=acme`, `useSearchParam('q')` is
 * `'acme'`. Re-renders when the URL changes.
 */
export function useSearchParam(name: string): string | null {
  const { router } = useRoute();
  const search = useSyncExternalStore(router.subscribe, router.search);
  return new URLSearchParams(search).get(name);
}

/** `const navigate = useNavigate()`, then `navigate('/orders')` or `navigate(href('/orders/:id', {id}))`. */
export function useNavigate(): Router['navigate'] {
  return useRoute().router.navigate;
}

/** The URL of a page: `href('/orders/:id', {id: 3})` is `/orders/3`. */
export function href<P extends string>(
  to: P,
  ...params: ParamValues<P>
): string {
  return fillPath(to, params[0]);
}

export type LinkProps<P extends string> = {
  to: P;
  replace?: boolean;
  children?: ReactNode;
} & ([ParamName<P>] extends [never]
  ? { params?: undefined }
  : { params: Record<ParamName<P>, string | number> }) &
  Omit<BaseAnchorProps, 'href'>;

/** A link to a page: `<Link to="/orders/:id" params={{id: order.id}}>{order.name}</Link>`; a real `<a href>`. */
export function Link<P extends string>({
  to,
  params,
  replace,
  ...anchor
}: LinkProps<P>) {
  const { router } = useRoute();
  const path = fillPath(to, params);
  return (
    <BaseAnchor
      {...anchor}
      href={path}
      onClick={linkClick(router, path, { replace })}
    />
  );
}
