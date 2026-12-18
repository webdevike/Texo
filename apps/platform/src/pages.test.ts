import { expect, test } from 'bun:test';
import {
  activeNav,
  fillPath,
  matchRoute,
  mergePages,
  parseManifest,
  pathProblem,
} from './pages';

const manifest = (entries: object[], base = true) =>
  parseManifest(JSON.stringify(entries), 'base/pages.json', base);
const base = manifest([
  { path: '/orders', file: 'Orders', title: 'Orders' },
  { path: '/customers', file: 'Customers', title: 'Customers' },
]);

test('page paths: fixed first word, lowercase segments, named params, no platform paths', () => {
  for (const ok of [
    '/',
    '/orders',
    '/orders/:id',
    '/orders/:id/lines/:line',
    '/q4-report',
  ])
    expect(pathProblem(ok)).toBeNull();
  for (const bad of [
    'orders',
    '//x',
    '/Orders',
    '/orders/',
    '/orders//x',
    '/:id',
    '/api/x',
    '/u',
    '/assets/a',
    '/v/1',
    '/a/b/c/d/e',
    '/orders/:id/:id',
    '/orders/:Id',
    '/or ders',
    '/orders?x=1',
    '/orders/../x',
    '/' + 'a'.repeat(80),
    1,
  ])
    expect(pathProblem(bad)).not.toBeNull();
});

test('pages.json: bad names, paths, keys and caps are refused with the entry', () => {
  const refuses = (entries: unknown, message: string | RegExp, isBase = true) =>
    expect(() =>
      parseManifest(JSON.stringify(entries), 'users/sam/pages.json', isBase),
    ).toThrow(message);
  refuses({ path: '/a' }, 'JSON array');
  refuses(
    [{ path: '/a', file: 'detail', title: 'A' }],
    'entry 1: "file" must be a page name',
  );
  refuses([{ path: '/a', file: '../Hack', title: 'A' }], 'page name');
  refuses([{ path: '/a', file: 'Hack.tsx', title: 'A' }], 'page name');
  refuses(
    [{ path: '/a', file: 'Assistant', title: 'A' }],
    'is the Ask AI chat',
  );
  refuses(
    [
      { path: '/a', file: 'A', title: 'A' },
      { path: '/b', file: 'A', title: 'B' },
    ],
    'entry 2: "A" is listed twice',
  );
  refuses([{ path: '/api/x', file: 'A', title: 'A' }], 'reserved');
  refuses([{ path: '/a', file: 'A', title: '' }], '"title"');
  refuses(
    [{ path: '/a', file: 'A', title: 'A', script: 'x' }],
    'unknown key "script"',
  );
  refuses(
    [{ path: '/a/:id', file: 'A', title: 'A', nav: true }],
    'cannot be in the nav',
  );
  refuses(
    [{ path: '/a', file: 'A', title: 'A', icon: 'IconTruck' }],
    '"icon" must be one of "home"',
  );
  expect(
    parseManifest(
      JSON.stringify([{ path: '/a', file: 'A', title: 'A', icon: 'truck' }]),
      'base/pages.json',
      true,
    ),
  ).toEqual([{ path: '/a', file: 'A', title: 'A', icon: 'truck' }]);
  refuses([{ file: 'A', remove: true }], 'base layer cannot remove');
  refuses(
    [{ file: 'A', remove: true, path: '/a' }],
    'a removal is exactly',
    false,
  );
  refuses(
    Array.from({ length: 25 }, (_, i) => ({
      path: '/p' + i,
      file: 'P' + i,
      title: 'P',
    })),
    'at most 24 pages',
  );
  expect(() => parseManifest('[{', 'base/pages.json', true)).toThrow(
    'base/pages.json: not valid JSON',
  );
});

test("a user's pages.json replaces base pages by file, removes them, and adds its own after the team's", () => {
  const own = manifest(
    [
      { path: '/orders', file: 'Orders', title: 'My orders' },
      { file: 'Customers', remove: true },
      { path: '/orders/:id', file: 'OrderDetail', title: 'Order' },
      { file: 'Gone', remove: true }, // base no longer has it: moot
    ],
    false,
  );
  expect(mergePages(base, own, 'users/sam/pages.json')).toEqual([
    { path: '/orders', file: 'Orders', title: 'My orders', nav: true },
    { path: '/orders/:id', file: 'OrderDetail', title: 'Order', nav: false },
  ]);
  expect(() =>
    mergePages(
      base,
      manifest(
        [
          { path: '/orders/:x', file: 'A', title: 'A' },
          { path: '/orders/:id', file: 'B', title: 'B' },
        ],
        false,
      ),
      'users/sam/pages.json',
    ),
  ).toThrow('"/orders/:id" (B) clashes with the path of A');
  expect(() =>
    mergePages(
      base,
      manifest([{ path: '/orders', file: 'Other', title: 'O' }], false),
      'x',
    ),
  ).toThrow('clashes with the path of Orders');
  expect(() =>
    mergePages(
      base,
      manifest(
        [
          { file: 'Orders', remove: true },
          { file: 'Customers', remove: true },
        ],
        false,
      ),
      'x',
    ),
  ).toThrow('at least one page must be in the nav');
});

test('routes: a fixed segment beats a parameter; params are decoded; the nav follows the first segment', () => {
  const routes = mergePages(
    base,
    manifest(
      [
        { path: '/orders/:id', file: 'OrderDetail', title: 'Order' },
        {
          path: '/orders/new',
          file: 'NewOrder',
          title: 'New order',
          nav: false,
        },
      ],
      false,
    ),
    'x',
  );
  expect(matchRoute(routes, '/orders/42')).toMatchObject({
    route: { file: 'OrderDetail' },
    params: { id: '42' },
  });
  expect(matchRoute(routes, '/orders/new')).toMatchObject({
    route: { file: 'NewOrder' },
    params: {},
  });
  expect(matchRoute(routes, '/orders/a%20b/')).toMatchObject({
    params: { id: 'a b' },
  });
  expect(matchRoute(routes, '/orders')).toMatchObject({
    route: { file: 'Orders' },
  });
  expect(matchRoute(routes, '/orders/1/x')).toBeNull();
  expect(matchRoute(routes, '/orders/%E0%A4%A')).toBeNull();
  expect(matchRoute(routes, '/')).toBeNull();
  expect(activeNav(routes, '/orders/42')?.file).toBe('Orders');
  expect(activeNav(routes, '/elsewhere')).toBeUndefined();
  expect(fillPath('/orders/:id/lines/:line', { id: 4, line: 'a/b' })).toBe(
    '/orders/4/lines/a%2Fb',
  );
  expect(() => fillPath('/orders/:id', {})).toThrow('Missing id');
});
