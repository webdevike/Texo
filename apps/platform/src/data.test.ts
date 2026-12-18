import { expect, test } from 'bun:test';
import type { TexoAppConfig } from './app';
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
const app = (search: TexoAppConfig['search']): TexoAppConfig => ({
  name: 'shop',
  title: 'Shop',
  description: '',
  workersSubdomain: 'x',
  secrets: '',
  apiModule: '@app/api',
  users: {},
  search,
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
});
