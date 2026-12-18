import { expect, test } from 'bun:test';
import type { TexoAppConfig, TexoScope, TexoScopeValue } from './app';
import { validateData, type DataConfig } from './data';

const data: DataConfig = {
  page_limit: 100,
  rate_limit_per_minute: 60,
  roles: { viewer: ['read'] },
  tables: {
    orders: {
      fields: { number: { type: 'text' }, total: { type: 'number' } },
      computed: { tax: 'orders.total * 0.1' },
    },
  },
};
const app = (
  search: TexoAppConfig['search'],
  users: TexoAppConfig['users'] = {},
): TexoAppConfig => ({
  name: 'shop',
  title: 'Shop',
  description: '',
  workersSubdomain: 'x',
  secrets: '',
  apiModule: '@app/api',
  users,
  search,
});
const scoped = (scope: TexoScope) =>
  app([], {
    rep: {
      name: 'Rae',
      title: 'rep',
      role: 'viewer',
      scope,
      scopeLabel: 'orders you handle',
    },
  });

test('a scope value is a non-empty string, a number or a list of them (an empty list is allowed: it matches nothing)', () => {
  for (const number of ['A-1', 7, ['A-1', 'A-2'], [3, 4], []])
    expect(() =>
      validateData(data, scoped({ orders: { number } })),
    ).not.toThrow();
  for (const number of ['', ' ', ['A-1', ''], [Number.NaN], [null], [['A-1']]])
    expect(() =>
      validateData(
        data,
        scoped({ orders: { number: number as TexoScopeValue } }),
      ),
    ).toThrow(
      'user rep: scope orders.number must be a non-empty string, a number or a list of them',
    );
  expect(() =>
    validateData(data, scoped({ orders: { numbr: 'A-1' } })),
  ).toThrow('scope names unknown field orders.numbr');
});

test('the ⌘K record search must name a real table, a record route and real fields', () => {
  const ok = { table: 'orders', label: 'Orders', path: '/orders/:id' };
  expect(() =>
    validateData(
      data,
      app([{ ...ok, title: 'Order {number}', description: '{id} · {tax}' }]),
    ),
  ).not.toThrow();
  expect(() =>
    validateData(data, app([{ ...ok, table: 'carts', title: '{id}' }])),
  ).toThrow('search: unknown table "carts"');
  expect(() =>
    validateData(data, app([{ ...ok, path: '/orders', title: '{id}' }])),
  ).toThrow('needs an :id parameter');
  expect(() =>
    validateData(data, app([{ ...ok, title: 'Order {numbr}' }])),
  ).toThrow('search orders: unknown field {numbr}');
  expect(() =>
    validateData(data, app([{ ...ok, title: '{id}', list: '/all-orders' }])),
  ).not.toThrow();
  expect(() =>
    validateData(data, app([{ ...ok, title: '{id}', list: '/orders/:id' }])),
  ).toThrow('search orders: list /orders/:id must be a page path');
});

test('a search kind prefers a known field with a string or number value, or the viewer home', () => {
  const kind = (prefer: unknown) =>
    app([
      {
        table: 'orders',
        label: 'Orders',
        path: '/orders/:id',
        title: '{number}',
        prefer: prefer as never,
      },
    ]);
  for (const prefer of [
    { field: 'number', value: 'A-1' },
    [{ field: 'tax', value: 0 }, 'home', { field: 'id', value: 3 }],
  ])
    expect(() => validateData(data, kind(prefer))).not.toThrow();
  expect(() =>
    validateData(data, kind({ field: 'numbr', value: 'A-1' })),
  ).toThrow('search orders: prefer needs a known field');
  expect(() => validateData(data, kind(['mine']))).toThrow(
    `search orders: prefer needs a known field (or 'home'), not "mine"`,
  );
  for (const value of [null, Number.NaN, ['A-1']])
    expect(() => validateData(data, kind({ field: 'number', value }))).toThrow(
      'search orders: prefer number needs a string or number value',
    );
  expect(() =>
    validateData(
      data,
      app([], {
        rep: {
          name: 'Rae',
          title: 'rep',
          role: 'viewer',
          scope: {},
          home: { orders: { numbr: 'A-1' } },
          scopeLabel: 'every order',
        },
      }),
    ),
  ).toThrow('user rep: home names unknown field orders.numbr');
});
