// A layer's pages: `pages.json` in base/ (the team default) and in users/<id>/ (merged over base by `file`). Each page
// is a route the shell serves at a real URL. Browser-, Worker- and Node-safe (no runtime imports).
import { assistantPage } from './assistant';

/**
 * One page in a `pages.json`: `path` is its URL (`/orders`, `/orders/:id`), `file` its component (`<file>.tsx` in the
 * layer), `title` its nav label, `nav` whether the nav lists it (default: yes unless the path has a `:param`), `icon`
 * its nav icon (one of `navIcons`).
 */
export type PageEntry = {
  path: string;
  file: string;
  title: string;
  nav?: boolean;
  icon?: NavIcon;
};
/** In a user's `pages.json`: hides a base page for that user. */
type PageRemoval = { file: string; remove: true };
export type ManifestEntry = PageEntry | PageRemoval;
/** A page after the merge, `nav` resolved. */
export type Page = {
  path: string;
  file: string;
  title: string;
  nav: boolean;
  icon?: NavIcon;
};

/** The icons a page may name in `pages.json` (Tabler icons the shell bundles for the sidebar and the ⌘K palette). */
const navIcons = [
  'home',
  'dashboard',
  'chart-bar',
  'chart-line',
  'chart-pie',
  'report',
  'table',
  'list',
  'list-check',
  'file',
  'files',
  'invoice',
  'receipt',
  'clipboard',
  'inbox',
  'mail',
  'message',
  'bell',
  'calendar',
  'clock',
  'users',
  'user',
  'building',
  'briefcase',
  'truck',
  'car',
  'gas-station',
  'map',
  'map-pin',
  'box',
  'package',
  'shopping-cart',
  'credit-card',
  'cash',
  'coin',
  'tag',
  'tool',
  'settings',
  'database',
  'folder',
  'star',
  'flag',
  'bolt',
  'world',
] as const;
export type NavIcon = (typeof navIcons)[number];
const isNavIcon = (value: unknown): value is NavIcon =>
  typeof value === 'string' && (navIcons as readonly string[]).includes(value);

export const pagesFile = 'pages.json';
const pageLimits = { pages: 24, segments: 4, path: 80, title: 40 };
/** A page file name: `OrderDetail` for `OrderDetail.tsx`. */
export const pageName = /^[A-Z][A-Za-z0-9]{0,39}$/;
const segment = /^(?:[a-z0-9][a-z0-9-]*|:[a-z][A-Za-z0-9]*)$/;
/** First path segments the Worker serves itself. */
const reserved = ['api', 'u', 'v', 'assets'];

function refuse(where: string, msg: string): never {
  throw Error(`Layer guard: ${where}: ${msg}`);
}
const segments = (path: string) => path.split('/').filter(Boolean);
export const hasParams = (path: string) => path.includes('/:');

/** Why `path` is not a page path, or null. */
export function pathProblem(path: unknown): string | null {
  if (typeof path !== 'string' || !path.startsWith('/'))
    return 'a path starts with "/"';
  if (path.length > pageLimits.path)
    return `a path has at most ${pageLimits.path} characters`;
  if (path === '/') return null;
  const parts = path.slice(1).split('/');
  if (parts.length > pageLimits.segments)
    return `a path has at most ${pageLimits.segments} segments`;
  for (const part of parts)
    if (!segment.test(part))
      return `"${part}" in ${JSON.stringify(path)} is not a segment (lowercase letters, digits and "-", or ":name")`;
  if (parts[0]!.startsWith(':'))
    return `${JSON.stringify(path)} must start with a fixed word, not a parameter`;
  if (reserved.includes(parts[0]!))
    return `"/${parts[0]}" is reserved by the platform`;
  const params = parts.filter((p) => p.startsWith(':'));
  if (new Set(params).size !== params.length)
    return `${JSON.stringify(path)} repeats a parameter`;
  return null;
}

/** Parses one layer's `pages.json`; throws `Layer guard: <where>: …`. Only a user layer may remove a base page. */
export function parseManifest(
  source: string,
  where: string,
  base: boolean,
): ManifestEntry[] {
  let json: unknown;
  try {
    json = JSON.parse(source);
  } catch {
    return refuse(where, 'not valid JSON');
  }
  if (!Array.isArray(json))
    return refuse(where, 'must be a JSON array of pages');
  if (json.length > pageLimits.pages)
    refuse(where, `at most ${pageLimits.pages} pages`);
  const files = new Set<string>();
  return json.map((raw: unknown, i): ManifestEntry => {
    const at = `${where} entry ${i + 1}`;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw))
      return refuse(at, 'must be an object');
    const entry = raw as Record<string, unknown>;
    const file = entry.file;
    if (typeof file !== 'string' || !pageName.test(file))
      return refuse(
        at,
        `"file" must be a page name like "OrderDetail" (${pageName.source})`,
      );
    if (file === assistantPage)
      refuse(at, `"${assistantPage}" is the Ask AI chat, not a page`);
    if (files.has(file)) refuse(at, `"${file}" is listed twice`);
    files.add(file);
    const keys = Object.keys(entry);
    if (entry.remove !== undefined) {
      if (base)
        refuse(at, 'the base layer cannot remove pages; delete the entry');
      if (
        entry.remove !== true ||
        keys.some((k) => k !== 'file' && k !== 'remove')
      )
        refuse(at, 'a removal is exactly {"file": "<Name>", "remove": true}');
      return { file, remove: true };
    }
    const unknown = keys.find(
      (k) => !['path', 'file', 'title', 'nav', 'icon'].includes(k),
    );
    if (unknown)
      refuse(
        at,
        `unknown key "${unknown}" (allowed: path, file, title, nav, icon)`,
      );
    const problem = pathProblem(entry.path);
    if (problem) refuse(at, problem);
    const path = entry.path as string;
    const title = typeof entry.title === 'string' ? entry.title.trim() : '';
    if (!title || title.length > pageLimits.title)
      refuse(at, `"title" must be 1 to ${pageLimits.title} characters`);
    if (entry.nav !== undefined && typeof entry.nav !== 'boolean')
      refuse(at, '"nav" must be true or false');
    if (entry.nav === true && hasParams(path))
      refuse(
        at,
        `${JSON.stringify(path)} has a parameter, so it cannot be in the nav`,
      );
    if (entry.icon !== undefined && !isNavIcon(entry.icon))
      refuse(
        at,
        `"icon" must be one of ${navIcons.map((n) => JSON.stringify(n)).join(', ')}`,
      );
    return {
      path,
      file,
      title,
      ...(entry.nav === undefined ? {} : { nav: entry.nav }),
      ...(entry.icon === undefined ? {} : { icon: entry.icon as NavIcon }),
    };
  });
}

/**
 * The pages a layer shows: base pages in order, each replaced by the layer's entry with the same `file` or dropped by its
 * removal, then the layer's own pages. Throws on clashing paths, too many pages or no page in the nav.
 */
export function mergePages(
  base: ManifestEntry[],
  layer: ManifestEntry[],
  where: string,
): Page[] {
  const resolve = (e: PageEntry): Page => ({
    path: e.path,
    file: e.file,
    title: e.title,
    nav: e.nav ?? !hasParams(e.path),
    ...(e.icon ? { icon: e.icon } : {}),
  });
  const own = new Map(layer.map((e) => [e.file, e]));
  const merged: Page[] = [];
  for (const e of base) {
    const over = own.get(e.file) ?? e;
    if (!('remove' in over)) merged.push(resolve(over));
  }
  // A removal of a page base no longer has is moot.
  for (const e of layer)
    if (!base.some((b) => b.file === e.file) && !('remove' in e))
      merged.push(resolve(e));
  if (merged.length > pageLimits.pages)
    refuse(where, `at most ${pageLimits.pages} pages`);
  const shapes = new Map<string, string>();
  for (const p of merged) {
    const shape = p.path.replace(/:[^/]+/g, ':');
    const clash = shapes.get(shape);
    if (clash)
      refuse(
        where,
        `${JSON.stringify(p.path)} (${p.file}) clashes with the path of ${clash}`,
      );
    shapes.set(shape, p.file);
  }
  if (!merged.some((p) => p.nav))
    refuse(where, 'at least one page must be in the nav');
  return merged;
}

export type Match<R> = { route: R; params: Record<string, string> };

/** The route for `path`: same number of segments, fixed segments equal; a fixed segment beats a parameter. */
export function matchRoute<R extends { path: string }>(
  routes: readonly R[],
  path: string,
): Match<R> | null {
  let parts: string[];
  try {
    parts = segments(path).map(decodeURIComponent);
  } catch {
    return null;
  }
  let best: Match<R> | null = null,
    bestRank = '';
  for (const route of routes) {
    const pattern = segments(route.path);
    if (pattern.length !== parts.length) continue;
    const params: Record<string, string> = {};
    let rank = '';
    const ok = pattern.every((p, i) => {
      if (p.startsWith(':')) {
        params[p.slice(1)] = parts[i]!;
        rank += '1';
        return true;
      }
      rank += '2';
      return p === parts[i];
    });
    if (ok && (!best || rank > bestRank)) {
      best = { route, params };
      bestRank = rank;
    }
  }
  return best;
}

/** The nav page `path` belongs to: the longest nav path that is a segment prefix of it (`/orders` for `/orders/3`). */
export function activeNav<R extends { path: string; nav: boolean }>(
  routes: readonly R[],
  path: string,
): R | undefined {
  const parts = segments(path);
  return routes
    .filter(
      (r) =>
        r.nav &&
        segments(r.path).every((p, i) => p === parts[i]) &&
        (r.path !== '/' || !parts.length),
    )
    .sort((a, b) => segments(b.path).length - segments(a.path).length)[0];
}

/** `/orders/:id` with `{id: 3}` -> `/orders/3`. Throws on a missing parameter. */
export function fillPath(
  pattern: string,
  params: Record<string, string | number> = {},
): string {
  return pattern.replace(/:([A-Za-z0-9]+)/g, (_, name: string) => {
    const value = params[name];
    if (value === undefined || value === '')
      throw Error(`Missing ${name} for ${pattern}`);
    return encodeURIComponent(String(value));
  });
}
