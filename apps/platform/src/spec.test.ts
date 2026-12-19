import { describe, expect, it } from 'bun:test';
import type { DataConfig } from './data';
import { checkSpecFile, pageSlots, specFile, specSchema } from './spec';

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
});
