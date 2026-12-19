import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TexoThemeProvider } from '../texo-theme-provider';
import { evaluate, exprFields, parseExpr, type Row } from './expr';
import { checkSpec, type SpecSchema, type SpecTarget } from './lang';
import {
  TexoSpec,
  TexoSpecSlot,
  TexoSpecSlots,
  deriveRows,
  groupRows,
  type TexoSpecData,
} from './render';
import { parseSpec } from './lang';

afterEach(cleanup);

const schema: SpecSchema = {
  tables: {
    trucks: { name: 'text', fleet: 'text', tank_gal: 'number' },
    invoices: {
      truck_id: 'ref',
      date: 'date',
      gallons: 'number',
      supplier: 'text',
      savings: 'number',
    },
  },
  routes: ['/trucks', '/trucks/:id'],
};
const slots: SpecTarget = {
  kind: 'blocks',
  pages: { Overview: { top: ['range'], bottom: [] } },
};
const page: SpecTarget = { kind: 'page' };

describe('expressions', () => {
  const rows: Row[] = [
    { a: 1, b: 10, t: { name: 'x' } },
    { a: 3, b: 0 },
    { a: 2, b: 5 },
  ];
  const ev = (src: string, row = rows[0]!) =>
    evaluate(parseExpr(src), row, rows);

  it('computes row arithmetic, set aggregates, norm and rank', () => {
    expect(ev('a * 2 + b / 5')).toBe(4);
    expect(ev('sum(a)')).toBe(6);
    expect(ev('avg(b)')).toBe(5);
    expect(ev('min(a)')).toBe(1);
    expect(ev('max(a, b)')).toBe(10);
    expect(ev('norm(a)', rows[2])).toBe(0.5);
    expect(ev('rank(a)', rows[1])).toBe(1);
    expect(ev('count()')).toBe(3);
    expect(ev('round(10 / 3, 2)')).toBe(3.33);
    expect(ev('clamp(a - 5, 0, 1)')).toBe(0);
    expect(ev('a > 2 ? "hi" : "lo"', rows[1])).toBe('hi');
    expect(ev('t.name')).toBe('x');
    expect(ev('b / 0')).toBe(0);
  });

  it('names the fields it reads', () => {
    expect([
      ...exprFields(parseExpr('round(x.y / sum(z), 2) > 1 ? a : -b')),
    ]).toEqual(['x.y', 'z', 'a', 'b']);
  });

  it('refuses JS, unknown functions, wrong arity and object machinery', () => {
    for (const bad of [
      'a.constructor',
      '__proto__',
      'x.prototype.y',
      'fetch(1)',
      'eval("1")',
      'a[0]',
      'a = 1',
      'a; b',
      '`x`',
      '() => 1',
      'round()',
      'clamp(1, 2)',
      'count(a)',
      '(a',
      'a b',
      'x'.repeat(2001),
      '('.repeat(100) + '1' + ')'.repeat(100),
    ])
      expect(() => parseExpr(bad), bad).toThrow(Error);
  });

  it('reads only own row data', () => {
    expect(ev('toString')).toBeUndefined();
    expect(ev('t.hasOwnProperty')).toBeUndefined();
    expect(ev('a.toFixed')).toBeUndefined();
  });

  it('survives fuzzing: parse throws only Errors, evaluate never throws', () => {
    const atoms = [
      'a',
      'b',
      't.name',
      '1',
      '2.5',
      '"s"',
      'sum(',
      'norm(',
      'round(',
      'if(',
      'min(',
      'count()',
      '(',
      ')',
      ',',
      '+',
      '-',
      '*',
      '/',
      '%',
      '?',
      ':',
      '<',
      '>=',
      '==',
      '!=',
      '&&',
      '||',
      '!',
      ' ',
      'constructor',
      '.',
      '[',
      ']',
      '$',
      '\\',
      "'",
      '`',
    ];
    let seed = 7;
    const rand = (n: number) => {
      seed = (seed * 1103515245 + 12345) % 2 ** 31;
      return seed % n;
    };
    let parsed = 0;
    for (let i = 0; i < 5000; i++) {
      const src = Array.from(
        { length: 1 + rand(12) },
        () => atoms[rand(atoms.length)],
      ).join('');
      let e;
      try {
        e = parseExpr(src);
      } catch (err) {
        expect(err).toBeInstanceOf(Error);
        continue;
      }
      parsed++;
      for (const r of rows) expect(() => evaluate(e, r, rows)).not.toThrow();
    }
    expect(parsed).toBeGreaterThan(200);
  });
});

describe('checkSpec', () => {
  it('accepts a valid slot program and a whole page with a multi-factor score', () => {
    expect(
      checkSpec(
        `root = Blocks("Overview", "top", [sec])
sec = Section("Overpaid per supplier", [chart])
chart = Chart("bar", Totals("invoices", "supplier", null, $range), "supplier", [Series("savings", "Overpaid")], "-savings", 10, "currency")`,
        schema,
        slots,
      ),
    ).toEqual([]);
    expect(
      checkSpec(
        `root = Page("Scores", [t])
t = Table(scored, [Column("Truck", "truck.name"), Column("Score", "score", "score")], "-score", 5, Highlight(3, "score"))
inv = Compute(Records("invoices", {date_from: "2026-01-01"}, 90), [Field("fair", "savings <= 0 ? 1 : 0")])
g = Group(inv, "truck_id", [Agg("over", "sum", "savings"), Agg("gal", "sum", "gallons"), Agg("fair_gal", "sum", "fair * gallons"), Agg("fills", "count")])
scored = Join(Compute(g, [Field("score", "round(100 * (2 * (1 - norm(over / gal)) + norm(fair_gal / gal)) / 3)")]), "trucks", "truck_id", "truck")`,
        schema,
        page,
      ),
    ).toEqual([]);
  });

  it('rejects unknown tables, fields, filters, params, slots and roots', () => {
    const issues = (src: string, target: SpecTarget = slots) =>
      checkSpec(src, schema, target).join('\n');
    expect(
      issues(
        `root = Blocks("Overview", "top", [Table(Records("drivers"), [Column("a", "b")])])`,
      ),
    ).toMatch(/no table "drivers"/);
    expect(
      issues(
        `root = Blocks("Overview", "top", [Table(Records("invoices"), [Column("a", "gallon")])])`,
      ),
    ).toMatch(/"gallon" is not a field/);
    expect(
      issues(
        `root = Blocks("Overview", "top", [Table(Records("invoices", {mine: false}), [Column("a", "gallons")])])`,
      ),
    ).toMatch(/can't filter on "mine"/);
    expect(
      issues(
        `root = Blocks("Overview", "top", [Table(Records("invoices", {mine: true}), [Column("a", "gallons")])])`,
      ),
    ).toBe('');
    expect(
      issues(
        `root = Page("p", [Table(Records("invoices", null, $range), [Column("a", "gallons")])], "d", [7, 30], 30)`,
        page,
      ),
    ).toBe('');
    expect(
      issues(
        `root = Page("p", [Table(Records("invoices", null, $range), [Column("a", "gallons")])])`,
        page,
      ),
    ).toMatch(/\$range .* not a param/);
    const opens = (open: string) =>
      issues(
        `root = Page("p", [Table(Records("invoices"), [Column("a", "gallons")], null, null, null, "${open}")])`,
        page,
      );
    expect(opens('/trucks/:truck_id')).toBe('');
    expect(opens('/invoices/:id')).toMatch(/not a page path a row can open/);
    expect(opens('/trucks/:truck')).toMatch(/"truck" is not a field/);
    expect(issues(`root = Page("p", [], "d", [7, 0.5])`, page)).toMatch(
      /ranges are whole days/,
    );
    expect(issues(`root = Page("p", [], "d", [7, 30], 90)`, page)).toMatch(
      /range 90 is not one of its ranges/,
    );
    expect(
      issues(
        `root = Blocks("Overview", "bottom", [Table(Records("invoices", null, $range), [Column("a", "gallons")])])`,
      ),
    ).toMatch(/\$range .* not a param/);
    expect(issues(`root = Blocks("Overview", "side", [])`)).toMatch(
      /no slot "side"/,
    );
    expect(issues(`root = Blocks("Trucks", "top", [])`)).toMatch(
      /no page "Trucks"/,
    );
    expect(issues(`root = Page("x", [])`)).toMatch(/root = Blocks/);
    expect(issues(`root = Blocks("Overview", "top", [])`, page)).toMatch(
      /root = Page/,
    );
    expect(
      issues(`root = Blocks("Overview", "top", [Text("a" + $range)])`),
    ).toMatch(/only literal values/);
    expect(
      issues(
        `root = Blocks("Overview", "top", [Stats([Stat("a", Records("invoices"), "sum(window.x)")])])`,
      ),
    ).toMatch(/"window.x" is not a field/);
    expect(
      issues(
        `root = Blocks("Overview", "top", [Stats([Stat("a", Records("invoices"), "eval(1)")])])`,
      ),
    ).toMatch(/Unknown function eval/);
    expect(
      issues(
        `root = Blocks("Overview", "top", [t])\nt = Table(Records("invoices"), [Column("a", "gallons")])\nu = Text("x")`,
      ),
    ).toMatch(/u is defined but never used/);
    expect(
      issues(`root = Blocks("Overview", "top", [t, missing])\nt = Text("x")`),
    ).toMatch(/missing is used/);
    expect(issues(`root = Blocks("Overview", "top", [Text(1)])`)).toMatch(
      /expects string/,
    );
    expect(issues(`root = Blocks("Overview", "top", [Widget("x")])`)).toMatch(
      /Unknown component/,
    );
    expect(issues(`root = Blocks("Overview", "top", [Text("x`)).toMatch(
      /mid-statement/,
    );
  });

  it('checks fields through Join, Group and Compute', () => {
    const issues = (src: string) => checkSpec(src, schema, page).join('\n');
    expect(
      issues(
        `root = Page("p", [Table(Group(Records("invoices"), "truck_id", [Agg("g", "sum", "gallons")]), [Column("a", "gallons")])])`,
      ),
    ).toMatch(/"gallons" is not a field of its source/);
    expect(
      issues(
        `root = Page("p", [Table(Join(Records("invoices"), "trucks", "truck_id", "truck"), [Column("a", "truck.nme")])])`,
      ),
    ).toMatch(/"truck.nme"/);
    expect(
      issues(
        `root = Page("p", [Table(Compute(Records("invoices"), [Field("x", "y * 2")]), [Column("a", "x")])])`,
      ),
    ).toMatch(/"y" is not a field here/);
  });
});

describe('sources', () => {
  const invoices: Row[] = [
    { id: 1, truck_id: 1, gallons: 100, savings: 10 },
    { id: 2, truck_id: 1, gallons: 50, savings: -5 },
    { id: 3, truck_id: 2, gallons: 200, savings: 40 },
  ];
  it('groups per row values with aggregates', () => {
    expect(
      groupRows(invoices, 'truck_id', [
        { name: 'gal', fn: 'sum', expr: 'gallons' },
        { name: 'fair_gal', fn: 'sum', expr: 'savings <= 0 ? gallons : 0' },
        { name: 'avg', fn: 'avg', expr: 'savings' },
        { name: 'n', fn: 'count' },
      ]),
    ).toEqual([
      { key: 1, count: 2, truck_id: 1, gal: 150, fair_gal: 50, avg: 2.5, n: 2 },
      { key: 2, count: 1, truck_id: 2, gal: 200, fair_gal: 0, avg: 40, n: 1 },
    ]);
  });
  it('scores per group: Compute, Group, Compute, Join', () => {
    const root =
      parseSpec(`root = Page("p", [Table(s, [Column("t", "truck.name")])])
s = Join(Compute(Group(Compute(Records("invoices"), [Field("fair", "savings <= 0 ? 1 : 0")]), "truck_id", [Agg("over", "sum", "savings"), Agg("gal", "sum", "gallons"), Agg("fair_gal", "sum", "fair * gallons")]), [Field("score", "round(100 * (2 * (1 - norm(over / gal)) + norm(fair_gal / gal)) / 3)")]), "trucks", "truck_id", "truck")`).root!;
    const table = (root.props.children as (typeof root)[])[0]!;
    const rows = deriveRows(table.props.source as typeof root, [
      invoices,
      [
        { id: 1, name: 'T1' },
        { id: 2, name: 'T2' },
      ],
    ]);
    expect(rows.map((r) => [(r.truck as Row).name, r.score])).toEqual([
      ['T1', 100],
      ['T2', 0],
    ]);
  });
});

const ui = (node: React.ReactNode) =>
  render(<TexoThemeProvider>{node}</TexoThemeProvider>);
function fakeData(rows: Record<string, Row[]>) {
  const calls: { table: string; query?: object }[] = [];
  const opened: string[] = [];
  const data: TexoSpecData = {
    useRows: (table, query) => {
      calls.push({ table, query });
      return { data: rows[table] ?? [], loading: false };
    },
    useSum: (table, by, query) => {
      calls.push({ table, query });
      return { data: [], loading: false };
    },
    useNavigate: () => (to) => opened.push(to),
  };
  return { data, calls, opened };
}
const tableSpec = `root = Blocks("Overview", "top", [sec])
sec = Section("Fills by truck", [t], "Last $range days, $other stays")
t = Table(Records("invoices", {supplier: "Shell"}, $range), [Column("Gallons", "gallons", "integer")], "-gallons", 1)`;

describe('TexoSpec', () => {
  it('reads params, always in scope, and draws the table', () => {
    vi.useFakeTimers({
      now: new Date('2026-12-18T12:00:00Z'),
      toFake: ['Date'],
    });
    const { data, calls } = fakeData({
      invoices: [
        { id: 1, gallons: 120 },
        { id: 2, gallons: 300 },
      ],
    });
    ui(<TexoSpec spec={tableSpec} data={data} params={{ range: 7 }} />);
    vi.useRealTimers();
    expect(screen.getByText('Fills by truck')).toBeTruthy();
    expect(screen.getByText('Last 7 days, $other stays')).toBeTruthy();
    expect(screen.getByText('300')).toBeTruthy();
    expect(screen.queryByText('120')).toBeNull();
    expect(calls[0]).toEqual({
      table: 'invoices',
      query: { supplier: 'Shell', from: '2026-12-11', mine: true },
    });
  });

  it('draws a streaming program statement by statement and reads a source only once it has arrived', () => {
    const { data, calls } = fakeData({ invoices: [{ id: 1, gallons: 5 }] });
    const cut = tableSpec.indexOf('[Column');
    const view = ui(
      <TexoSpec
        spec={tableSpec.slice(0, cut)}
        streaming
        data={data}
        params={{ range: 7 }}
      />,
    );
    expect(screen.getByText('Fills by truck')).toBeTruthy();
    expect(calls).toEqual([]);
    act(() =>
      view.rerender(
        <TexoThemeProvider>
          <TexoSpec spec={tableSpec} data={data} params={{ range: 7 }} />
        </TexoThemeProvider>,
      ),
    );
    expect(screen.getByText('5')).toBeTruthy();
    expect(new Set(calls.map((c) => JSON.stringify(c))).size).toBe(1);
  });

  it("reads a Page's header range switch as $range", () => {
    vi.useFakeTimers({
      now: new Date('2026-12-18T12:00:00Z'),
      toFake: ['Date'],
    });
    const { data, calls } = fakeData({ invoices: [{ id: 1, gallons: 9 }] });
    ui(
      <TexoSpec
        spec={`root = Page("Gallons", [Text("Last $range days"), Table(Records("invoices", null, $range), [Column("Gallons", "gallons")])], "d", [7, 30, 90], 30)`}
        data={data}
      />,
    );
    expect(screen.getByText('Last 30 days')).toBeTruthy();
    expect(calls.at(-1)?.query).toMatchObject({ from: '2026-11-18' });
    act(() => {
      fireEvent.click(screen.getByLabelText('7 days'));
    });
    vi.useRealTimers();
    expect(screen.getByText('Last 7 days')).toBeTruthy();
    expect(calls.at(-1)?.query).toMatchObject({ from: '2026-12-11' });
  });

  it("opens a row's page", () => {
    const { data, opened } = fakeData({
      invoices: [{ id: 1, truck_id: 12, gallons: 9 }],
    });
    ui(
      <TexoSpec
        spec={`root = Page("p", [Table(Records("invoices"), [Column("Gallons", "gallons")], null, null, null, "/trucks/:truck_id")])`}
        data={data}
      />,
    );
    fireEvent.click(screen.getByText('9'));
    expect(opened).toEqual(['/trucks/12']);
  });

  it('puts blocks in their slot only', () => {
    const { data } = fakeData({ invoices: [{ id: 1, gallons: 42 }] });
    ui(
      <TexoSpecSlots specs={{ top: tableSpec }} data={data}>
        <TexoSpecSlot name="bottom" />
        <TexoSpecSlot name="top" params={{ range: 30 }} />
      </TexoSpecSlots>,
    );
    expect(screen.getAllByText('Fills by truck')).toHaveLength(1);
    expect(screen.getByText('42')).toBeTruthy();
  });
});
