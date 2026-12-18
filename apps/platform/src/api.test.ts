import { test, expect } from 'bun:test';
import { where } from './api';
import { queryString } from './client';
import type { DataConfig } from './data';

const data: DataConfig = {
  page_limit: 100,
  rate_limit_per_minute: 100,
  roles: { viewer: ['read'] },
  tables: {
    regions: { fields: { name: { type: 'text', required: true } } },
    orders: {
      fields: {
        name: { type: 'text' },
        region_id: { type: 'ref', table: 'regions' },
        rep: { type: 'text' },
      },
    },
    invoices: {
      fields: {
        order_id: { type: 'ref', table: 'orders' },
        date: { type: 'date' },
        quantity: { type: 'number' },
      },
    },
  },
};
const sam = { orders: { rep: 'Sam' } };
const q = (s: string) => new URLSearchParams(s);

test('mine=1 applies the viewer scope to the table and through refs; an empty scope is everything', () => {
  expect(where(data, 'orders', q('mine=1'), sam)).toEqual({
    sql: ' WHERE rep = ?',
    binds: ['Sam'],
  });
  expect(where(data, 'invoices', q('mine=1&from=2026-12-01'), sam)).toEqual({
    sql: ' WHERE order_id IN (SELECT id FROM orders WHERE rep = ?) AND date >= ?',
    binds: ['Sam', '2026-12-01'],
  });
  expect(where(data, 'invoices', q('mine=1'), {})).toEqual({
    sql: '',
    binds: [],
  });
  // A scope on a table two refs away still reaches the rows.
  expect(
    where(data, 'invoices', q('mine=1'), { regions: { name: 'North' } }),
  ).toEqual({
    sql: ' WHERE order_id IN (SELECT id FROM orders WHERE region_id IN (SELECT id FROM regions WHERE name = ?))',
    binds: ['North'],
  });
});

test('without mine the scope is not applied; bad filters are refused', () => {
  expect(where(data, 'orders', q('rep=Rae'), sam)).toEqual({
    sql: ' WHERE rep = ?',
    binds: ['Rae'],
  });
  expect(() => where(data, 'orders', q('mine=yes'), sam)).toThrow('Bad mine');
  expect(() => where(data, 'orders', q('secret=1'), sam)).toThrow(
    'Unknown filter',
  );
  expect(() => where(data, 'invoices', q('from=yesterday'), sam)).toThrow(
    'Bad from',
  );
});

test('the client sends mine: true as mine=1 and drops empty filters', () => {
  expect(
    queryString({ mine: true, from: '2026-12-01', to: undefined, rep: '' }),
  ).toBe('mine=1&from=2026-12-01');
  expect(queryString({ mine: false, order_id: 3 })).toBe('order_id=3');
});
