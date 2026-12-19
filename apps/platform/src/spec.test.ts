import { describe, expect, it } from 'bun:test';
import type { TexoAppConfig } from './app';
import type { DataConfig } from './data';
import type { Guard } from './guard';
import {
  checkSpecFile,
  pageSlots,
  specFile,
  specFiles,
  specSchema,
} from './spec';

const data: DataConfig = {
  page_limit: 100,
  rate_limit_per_minute: 60,
  roles: { viewer: ['read'], outsider: [] },
  tables: {
    orders: {
      fields: {
        account: { type: 'text' },
        total: { type: 'number' },
        placed: { type: 'date' },
      },
      computed: { margin: 'total * 0.2' },
    },
  },
};

describe('page specs', () => {
  it('names page and slot specs', () => {
    expect(specFile('Orders.spec')).toEqual({ page: 'Orders' });
    expect(specFile('Orders.after-chart.spec')).toEqual({
      page: 'Orders',
      slot: 'after-chart',
    });
    expect(specFile('orders.spec')).toBeNull();
    expect(specFile('Orders.tsx')).toBeNull();
    expect(specFile('Orders.Top.spec')).toBeNull();
  });

  it('lets a role read only what it may', () => {
    expect(specSchema(data, 'viewer').tables.orders).toEqual({
      id: 'number',
      account: 'text',
      total: 'number',
      placed: 'date',
      margin: 'number',
    });
    expect(specSchema(data, 'outsider')).toEqual({ tables: {} });
    expect(specSchema(data, 'nobody')).toEqual({ tables: {} });
  });

  it('reads slots and their params from a page', () => {
    expect(
      pageSlots(`<BaseStack>
  <TexoSpecSlot name="top" />
  <Chart />
  <TexoSpecSlot name="after-chart" params={{ range: Number(days), region }} />
</BaseStack>`),
    ).toEqual({ top: [], 'after-chart': ['range', 'region'] });
  });

  it('accepts a checked slot spec and refuses one the role cannot read or in the wrong file', () => {
    const pages = { Orders: { top: ['range'] } };
    const spec = `root = Blocks("Orders", "top", [t])
t = Table(Records("orders", null, $range), [Column("Account", "account"), Column("Margin", "margin", "currency")])`;
    expect(
      checkSpecFile(
        'users/a/Orders.top.spec',
        spec,
        specSchema(data, 'viewer'),
        pages,
      ),
    ).toBe(spec);
    expect(() =>
      checkSpecFile(
        'users/a/Orders.top.spec',
        spec,
        specSchema(data, 'outsider'),
        pages,
      ),
    ).toThrow(/no table "orders"/);
    expect(() =>
      checkSpecFile(
        'users/a/Orders.top.spec',
        spec.replace('"top"', '"bottom"'),
        specSchema(data, 'viewer'),
        { Orders: { top: ['range'], bottom: ['range'] } },
      ),
    ).toThrow(/must hold Blocks\("Orders", "top"/);
  });

  it('writes one slot spec per program of an answer for several slots, and says why an ask needs code', () => {
    const app = {
      users: { a: { role: 'viewer' } },
    } as unknown as TexoAppConfig;
    const guard = {
      layerDir: (user: string) => `users/${user}`,
      pages: () => [{ file: 'Orders', path: '/orders', title: 'Orders' }],
    } as unknown as Guard;
    const pending = {
      'base/Orders.tsx': `<TexoSpecSlot name="top" params={{ range: days }} />
<TexoSection title="Lines" />
<TexoSpecSlot name="bottom" />`,
    };
    const top = `root = Blocks("Orders", "top", [Stats([Stat("Total", Records("orders", null, $range), "sum(total)", "currency")])])`;
    const bottom = `root = Blocks("Orders", "bottom", [t])
t = Table(Records("orders"), [Column("Account", "account")])`;
    expect(
      specFiles(app, guard, data, 'a', `${top}\n\n${bottom}`, pending),
    ).toEqual({
      'users/a/Orders.top.spec': top + '\n',
      'users/a/Orders.bottom.spec': bottom + '\n',
    });
    expect(() =>
      specFiles(app, guard, data, 'a', `${top}\n${top}`, pending),
    ).toThrow(/One program per slot/);
    expect(() =>
      specFiles(
        app,
        guard,
        data,
        'a',
        `${top}\n${bottom.replace('"orders"', '"order"')}`,
        pending,
      ),
    ).toThrow(/no table "order"/);
    expect(() =>
      specFiles(app, guard, data, 'a', 'NEEDS_CODE: a modal', pending),
    ).toThrow('The ask needs code (NEEDS_CODE: a modal)');
  });
});
