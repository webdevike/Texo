import { test, expect } from 'bun:test';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createTableApi, where } from './api';
import type { TexoAppConfig, TexoScope } from './app';
import { createClient, queryString, setSession } from './client';
import { recordGroups, type SearchFound } from './search';
import { validateData, type DataConfig } from './data';
import { tablesSql } from './gen';
import { memoryD1 } from './testing';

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

test('a scope value that is a list is IN, through refs too; an empty list matches nothing', () => {
  const reps = { orders: { rep: ['Sam', 'Rae'] } };
  expect(where(data, 'orders', q('mine=1'), reps)).toEqual({
    sql: ' WHERE rep IN (?, ?)',
    binds: ['Sam', 'Rae'],
  });
  expect(where(data, 'invoices', q('mine=1'), reps)).toEqual({
    sql: ' WHERE order_id IN (SELECT id FROM orders WHERE rep IN (?, ?))',
    binds: ['Sam', 'Rae'],
  });
  expect(where(data, 'invoices', q('mine=1'), { orders: { rep: [] } })).toEqual(
    {
      sql: ' WHERE order_id IN (SELECT id FROM orders WHERE 0)',
      binds: [],
    },
  );
});

test('the client sends mine: true as mine=1 and drops empty filters', () => {
  expect(
    queryString({ mine: true, from: '2026-12-01', to: undefined, rep: '' }),
  ).toBe('mine=1&from=2026-12-01');
  expect(queryString({ mine: false, order_id: 3 })).toBe('order_id=3');
});

// The routes on bun:sqlite: offices, accounts with two date fields and a computed field, 60 payments.
const ledger: DataConfig = {
  page_limit: 3,
  rate_limit_per_minute: 100000,
  roles: { viewer: ['read'] },
  tables: {
    offices: { fields: { name: { type: 'text', required: true } } },
    accounts: {
      fields: {
        name: { type: 'text', required: true },
        office_id: { type: 'ref', table: 'offices' },
        status: { type: 'enum', values: ['open', 'closed'] },
        opened: { type: 'date' },
        closed: { type: 'date' },
        balance: { type: 'number' },
      },
      computed: { past_due: 'balance * 2' },
    },
    payments: {
      fields: {
        account_id: { type: 'ref', table: 'accounts' },
        paid: { type: 'date' },
        amount: { type: 'number' },
      },
    },
  },
};
type Account = {
  id: number;
  name: string;
  office_id: number;
  status: 'open' | 'closed';
  opened: string;
  closed: string | null;
  balance: number;
  past_due: number;
};
type Payment = { id: number; account_id: number; paid: string; amount: number };
const accountRows: [string, number, string, string, string | null, number][] = [
  ['Ada', 1, 'open', '2026-01-10', null, 100],
  ['Bo', 1, 'closed', '2026-02-10', '2026-09-15', 300],
  ['Cy', 2, 'open', '2026-03-10', null, 50],
  ['Di', 2, 'closed', '2026-04-10', '2026-11-20', 250],
  ['Ed', 3, 'open', '2026-05-10', null, 400],
  ['Fay', 3, 'closed', '2026-06-10', '2026-06-30', 20],
  ['Gus', 1, 'open', '2026-07-10', null, 10],
];
const paymentAccount = (i: number) => (i % 7) + 1;
const sql = (v: string | number | null) =>
  v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${v}'`;
const appDir = mkdtempSync(join(tmpdir(), 'texo-api-'));
mkdirSync(join(appDir, 'migrations'));
writeFileSync(join(appDir, 'migrations/0002_tables.sql'), tablesSql(ledger));
writeFileSync(
  join(appDir, 'migrations/0003_seed.sql'),
  [
    "INSERT INTO offices(name) VALUES ('North'), ('East'), ('West');",
    ...accountRows.map(
      (r) =>
        `INSERT INTO accounts(name, office_id, status, opened, closed, balance) VALUES (${r.map(sql).join(', ')});`,
    ),
    ...Array.from(
      { length: 60 },
      (_, i) =>
        `INSERT INTO payments(account_id, paid, amount) VALUES (${paymentAccount(i)}, '2026-12-${String((i % 28) + 1).padStart(2, '0')}', ${i});`,
    ),
  ].join('\n'),
);
const viewer = (scope: TexoScope) => ({
  name: 'Viewer',
  title: 'viewer',
  role: 'viewer',
  scope,
  scopeLabel: 'accounts you handle',
});
const ledgerApp: TexoAppConfig = {
  name: 'ledger',
  title: 'Ledger',
  description: '',
  apiModule: '@ledger/api',
  search: [
    {
      table: 'accounts',
      label: 'Accounts',
      path: '/accounts/:id',
      title: '{name}',
      description: '{status} · account {id}',
    },
    {
      table: 'offices',
      label: 'Offices',
      path: '/offices/:id',
      title: '{name}',
    },
  ],
  users: {
    owner: viewer({}),
    two: viewer({ accounts: { office_id: [1, 2] } }),
    regional: viewer({ offices: { name: ['North', 'East'] } }),
    west: viewer({ accounts: { office_id: 3 } }),
    none: viewer({ accounts: { office_id: [] } }),
  },
};
const db = memoryD1(appDir);
const tableApi = createTableApi(ledgerApp, ledger);
const call = (user: string, path: string) =>
  tableApi(
    new Request('https://app.test/api/t/' + path, {
      headers: { 'X-User': user },
    }),
    db,
    path.split('?')[0]!,
  );
async function get<T>(user: string, path: string): Promise<T> {
  const res = await call(user, path);
  expect(res.status).toBe(200);
  return res.json() as Promise<T>;
}
async function refused(user: string, path: string) {
  const res = await call(user, path);
  expect(res.status).toBe(400);
  return ((await res.json()) as { error: string }).error;
}
type List<T> = { rows: T[]; total: number };
const names = (list: List<Account>) => list.rows.map((a) => a.name);

test('the ledger config and its list scopes are valid', () => {
  expect(() => validateData(ledger, ledgerApp)).not.toThrow();
});

test('<date field>_from/_to bound any date field; plain from/to the first one', async () => {
  const closedSince = await get<List<Account>>(
    'owner',
    'accounts?closed_from=2026-09-01&sort=name',
  );
  expect(names(closedSince)).toEqual(['Bo', 'Di']);
  expect(
    names(
      await get(
        'owner',
        'accounts?closed_from=2026-06-01&closed_to=2026-09-30&sort=name',
      ),
    ),
  ).toEqual(['Bo', 'Fay']);
  expect(
    names(await get('owner', 'accounts?from=2026-06-01&sort=name')),
  ).toEqual(['Fay', 'Gus']);
  expect(
    names(
      await get(
        'owner',
        'accounts?opened_to=2026-03-10&closed_from=2026-01-01&sort=name',
      ),
    ),
  ).toEqual(['Bo']);
  expect(await refused('owner', 'accounts?closed_from=soon')).toBe(
    'Bad closed_from',
  );
  expect(await refused('owner', 'accounts?name_from=A')).toBe(
    'Unknown filter name_from',
  );
});

test('sort takes fields, computed fields and id, ascending or descending; anything else is refused', async () => {
  expect(names(await get('owner', 'accounts?sort=-past_due'))).toEqual([
    'Ed',
    'Bo',
    'Di',
  ]);
  expect(names(await get('owner', 'accounts?sort=name'))).toEqual([
    'Ada',
    'Bo',
    'Cy',
  ]);
  expect(names(await get('owner', 'accounts?sort=status,-balance'))).toEqual([
    'Bo',
    'Di',
    'Fay',
  ]);
  expect(
    names(await get('owner', 'accounts?sort=status,-balance&page=2')),
  ).toEqual(['Ed', 'Ada', 'Cy']);
  expect(
    names(await get('owner', 'accounts?sort=-id&mine=1&office_id=1')),
  ).toEqual(['Gus', 'Bo', 'Ada']);
  for (const bad of [
    'secret',
    '-',
    'name;DROP TABLE accounts',
    'name DESC',
    'name,,id',
  ])
    expect(
      await refused('owner', 'accounts?sort=' + encodeURIComponent(bad)),
    ).toStartWith('Bad sort: unknown field');
  expect((await get<List<Account>>('owner', 'accounts')).total).toBe(7);
});

test('sums group by several fields, with each group field by name and the totals', async () => {
  type Group = Record<string, string | number>;
  const groups = await get<Group[]>(
    'owner',
    'accounts/sum?by=office_id,status',
  );
  expect(groups).toHaveLength(6);
  expect(groups[0]).toEqual({
    key: '1 · closed',
    office_id: 1,
    status: 'closed',
    count: 1,
    balance: 300,
    past_due: 600,
  });
  expect(groups[1]).toEqual({
    key: '1 · open',
    office_id: 1,
    status: 'open',
    count: 2,
    balance: 110,
    past_due: 220,
  });
  expect(groups.reduce((n, g) => n + (g.count as number), 0)).toBe(7);
  expect(groups.reduce((n, g) => n + (g.balance as number), 0)).toBe(1130);
  // One field keeps `key` as the value itself.
  expect(await get('owner', 'accounts/sum?by=status')).toEqual([
    {
      key: 'closed',
      status: 'closed',
      count: 3,
      balance: 570,
      past_due: 1140,
    },
    { key: 'open', status: 'open', count: 4, balance: 560, past_due: 1120 },
  ]);
  // Office balances: 1 = 410, 2 = 300, 3 = 420.
  expect(
    await get<Group[]>(
      'owner',
      'accounts/sum?by=office_id&sort=-balance&limit=2',
    ),
  ).toMatchObject([
    { key: 3, balance: 420 },
    { key: 1, balance: 410 },
  ]);
  expect(await refused('owner', 'accounts/sum?by=office_id,secret')).toBe(
    'Unknown group field "secret"',
  );
  expect(await refused('owner', 'accounts/sum?by=status,status')).toBe(
    'Repeated group field',
  );
  expect(await refused('owner', 'accounts/sum?by=status&sort=name')).toBe(
    'Bad sort: unknown field name',
  );
  expect(await refused('owner', 'accounts/sum?by=status&limit=0')).toBe(
    'Bad limit',
  );
});

test('list scopes are IN on lists, sums and reads by id, also through refs; an empty list sees nothing', async () => {
  const inTwo = accountRows
    .map((r, i) => [r[0], r[1], i + 1] as const)
    .filter(([, office]) => office !== 3);
  const twoNames = inTwo.map(([name]) => name).sort();
  const twoIds = new Set(inTwo.map(([, , id]) => id));
  for (const user of ['two', 'regional']) {
    const mine = await get<List<Account>>(
      user,
      'accounts?mine=1&sort=name&limit=3',
    );
    expect(mine.total).toBe(5);
    expect(names(mine)).toEqual(twoNames.slice(0, 3));
    const payments = await get<List<Payment>>(
      user,
      'payments?mine=1&sort=-amount',
    );
    expect(payments.total).toBe(
      Array.from({ length: 60 }, (_, i) => paymentAccount(i)).filter((a) =>
        twoIds.has(a),
      ).length,
    );
    expect(payments.rows.every((p) => twoIds.has(p.account_id))).toBe(true);
    const sums = await get<{ key: number }[]>(
      user,
      'payments/sum?by=account_id&mine=1',
    );
    expect(sums.map((s) => s.key)).toEqual([...twoIds].sort());
    // By id: always scoped; outside the scope (Ed is in office 3) answers 200 null.
    expect((await get<Account>(user, 'accounts/1')).name).toBe('Ada');
    expect(await get(user, 'accounts/5')).toBeNull();
  }
  expect((await get<List<Account>>('west', 'accounts?mine=1')).total).toBe(2);
  expect((await get<List<Account>>('none', 'accounts?mine=1')).total).toBe(0);
  expect(await get('none', 'payments/sum?by=account_id&mine=1')).toEqual([]);
  expect(await get('none', 'accounts/1')).toBeNull();
  // Sort, limit and ranges never widen the scope.
  expect(
    (
      await get<List<Account>>(
        'west',
        'accounts?mine=1&sort=-balance&limit=1&opened_from=2026-01-01',
      )
    ).rows.map((a) => a.office_id),
  ).toEqual([3]);
});

test('a read by id answers 200 null for a missing row and a bad id', async () => {
  expect((await get<Account>('owner', 'accounts/5')).name).toBe('Ed');
  for (const path of ['accounts/99', 'accounts/0', 'accounts/abc'])
    expect(await get('owner', path)).toBeNull();
});

const search = (user: string, query: string) =>
  tableApi.search(
    new Request('https://app.test/api/search?' + query, {
      headers: { 'X-User': user },
    }),
    db,
  );
async function found(user: string, query: string) {
  const res = await search(user, query);
  expect(res.status).toBe(200);
  const body = (await res.json()) as Record<
    string,
    { rows: { name: string }[] }
  >;
  return Object.fromEntries(
    Object.entries(body).map(([kind, { rows }]) => [
      kind,
      rows.map((r) => r.name),
    ]),
  );
}

test('search finds records in the database by their template fields, in the viewer scope', async () => {
  // Every word in a title or description field; title-prefix matches first, then newest.
  expect(await found('owner', 'q=a')).toEqual({
    accounts: ['Ada', 'Fay'],
    offices: ['East'],
  });
  expect(await found('owner', 'q=bo+closed')).toEqual({
    accounts: ['Bo'],
    offices: [],
  });
  // A whole number (or #number) is the id, whether or not a template shows it.
  expect(await found('owner', 'q=5')).toEqual({
    accounts: ['Ed'],
    offices: [],
  });
  expect(await found('owner', 'q=%232')).toEqual({
    accounts: ['Bo'],
    offices: ['East'],
  });
  // The scope always applies, directly and through refs; an empty list sees nothing.
  expect((await found('two', 'q=a')).accounts).toEqual(['Ada']);
  expect((await found('west', 'q=closed')).accounts).toEqual(['Fay']);
  expect((await found('regional', 'q=closed')).accounts).toEqual(['Di', 'Bo']);
  expect((await found('none', 'q=a')).accounts).toEqual([]);
  // limit per kind, kinds, and LIKE wildcards in the query match literally.
  expect(await found('owner', 'q=a&limit=1&kinds=accounts')).toEqual({
    accounts: ['Ada'],
  });
  expect(await found('owner', 'q=%25')).toEqual({ accounts: [], offices: [] });
  expect(await found('owner', 'q=_')).toEqual({ accounts: [], offices: [] });
  expect(await found('owner', 'q=+')).toEqual({});
});

test('search ranks an exact title match first, then title prefixes, then the rest, each newest first', async () => {
  // An old account whose name is inside many newer ones (the 5 per kind would otherwise be all newer prefixes).
  const dir = mkdtempSync(join(tmpdir(), 'texo-search-'));
  mkdirSync(join(dir, 'migrations'));
  writeFileSync(join(dir, 'migrations/0002_tables.sql'), tablesSql(ledger));
  const accounts = [
    'Harbor',
    'Harbor East',
    'Old Harbor',
    ...Array.from({ length: 6 }, (_, i) => `Harbor Dock ${i}`),
    'New Harbor',
  ];
  writeFileSync(
    join(dir, 'migrations/0003_seed.sql'),
    [
      "INSERT INTO offices(name) VALUES ('North');",
      ...accounts.map(
        (name) =>
          `INSERT INTO accounts(name, office_id, status, opened, balance) VALUES ('${name}', 1, 'open', '2026-01-10', 0);`,
      ),
    ].join('\n'),
  );
  const harbor = memoryD1(dir);
  async function ranked(query: string) {
    const res = await tableApi.search(
      new Request('https://app.test/api/search?kinds=accounts&' + query, {
        headers: { 'X-User': 'owner' },
      }),
      harbor,
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      accounts: { rows: { name: string }[]; total: number };
    };
    return body.accounts.rows.map((a) => a.name);
  }
  expect(await ranked('q=harbor')).toEqual([
    'Harbor',
    'Harbor Dock 5',
    'Harbor Dock 4',
    'Harbor Dock 3',
    'Harbor Dock 2',
  ]);
  expect(await ranked('q=HARBOR&limit=20')).toEqual([
    'Harbor',
    ...[5, 4, 3, 2, 1, 0].map((i) => `Harbor Dock ${i}`),
    'Harbor East',
    'New Harbor',
    'Old Harbor',
  ]);
  // An id leads, ahead of newer rows that merely contain the number (account 1 is "Harbor").
  expect(await ranked('q=1')).toEqual(['Harbor', 'Harbor Dock 1']);
  expect(await ranked('q=%234')).toEqual(['Harbor Dock 0']);

  // 10 accounts share "harbor": the palette shows 5 and a "See all" row to the list filtered by the query.
  const res = await tableApi.search(
    new Request('https://app.test/api/search?q=harbor', {
      headers: { 'X-User': 'owner' },
    }),
    harbor,
  );
  const body = (await res.json()) as SearchFound;
  expect(body.accounts!.total).toBe(10);
  expect(body.accounts!.rows).toHaveLength(5);
  const [palette, offices] = recordGroups(
    ledgerApp.search!,
    body,
    'harbor',
    String,
  );
  expect(palette!.items.map((i) => [i.label, i.description, i.to])).toEqual([
    ['Harbor', 'open · account 1', '/accounts/1'],
    ...[5, 4, 3, 2].map((i) => [
      `Harbor Dock ${i}`,
      `open · account ${i + 4}`,
      `/accounts/${i + 4}`,
    ]),
    ["See all 10 accounts matching 'harbor'", undefined, '/accounts?q=harbor'],
  ]);
  expect(offices!.items).toEqual([]);
  // That list reads `q` through the same matching, every one of the 10 on its pages.
  const list = await tableApi(
    new Request('https://app.test/api/t/accounts?q=harbor&mine=1&limit=20', {
      headers: { 'X-User': 'owner' },
    }),
    harbor,
    'accounts',
  );
  expect(((await list.json()) as { total: number }).total).toBe(10);
});

test('a palette row without the id in its templates leads its second line with #id; See all only past the rows shown', () => {
  const kinds = [
    {
      table: 'offices',
      label: 'Offices',
      path: '/offices/:id/overview',
      list: '/all-offices',
      title: '{name}',
      description: '{city}',
    },
  ];
  const groups = recordGroups(
    kinds,
    {
      offices: {
        rows: [
          { id: 9, name: 'North', city: 'Oslo' },
          { id: 4, name: 'North', city: 'Bergen' },
        ],
        total: 3,
      },
    },
    'north',
    String,
  );
  expect(groups[0]!.items.map((i) => [i.description, i.to])).toEqual([
    ['#9 · Oslo', '/offices/9/overview'],
    ['#4 · Bergen', '/offices/4/overview'],
    [undefined, '/all-offices?q=north'],
  ]);
  const all = recordGroups(
    [{ ...kinds[0]!, description: undefined }],
    { offices: { rows: [{ id: 9, name: 'North' }], total: 1 } },
    'north',
    String,
  );
  expect(all[0]!.items.map((i) => [i.description, i.to])).toEqual([
    ['#9', '/offices/9/overview'],
  ]);
});

test('a list filtered by q matches as the search does, within the viewer scope', async () => {
  const list = (user: string, query: string) =>
    get<List<Account>>(user, 'accounts?' + query);
  expect(names(await list('owner', 'q=closed&sort=name'))).toEqual([
    'Bo',
    'Di',
    'Fay',
  ]);
  // mine=1 keeps the viewer's scope, directly and through refs.
  expect(names(await list('two', 'q=closed&mine=1&sort=name'))).toEqual([
    'Bo',
    'Di',
  ]);
  expect(names(await list('west', 'q=closed&mine=1'))).toEqual(['Fay']);
  expect(names(await list('regional', 'q=closed&mine=1&sort=name'))).toEqual([
    'Bo',
    'Di',
  ]);
  expect((await list('none', 'q=a&mine=1')).total).toBe(0);
  // Every word must match; an id (or #id) matches too; the total counts every match past the page.
  expect(names(await list('owner', 'q=open+a'))).toEqual(['Ada']);
  expect(names(await list('owner', 'q=%235'))).toEqual(['Ed']);
  const open = await list('owner', 'q=open&sort=name');
  expect([names(open), open.total]).toEqual([['Ada', 'Cy', 'Ed'], 4]);
  // Only tables the palette searches; sums filter the same way.
  expect(await refused('owner', 'payments?q=1')).toBe(
    'Unknown filter q: payments has no search entry',
  );
  expect(
    await get<{ key: string; count: number }[]>(
      'two',
      'accounts/sum?by=status&q=a&mine=1',
    ),
  ).toEqual([expect.objectContaining({ key: 'open', count: 1 })]);
});

test('prefer ranks same-named rows within a tier: the active record before a newer inactive one, the viewer home next', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'texo-prefer-'));
  mkdirSync(join(dir, 'migrations'));
  writeFileSync(join(dir, 'migrations/0002_tables.sql'), tablesSql(ledger));
  const rows: [string, number, string][] = [
    ['Ann Kim', 1, 'open'], // 1: the active record
    ['Ann Kim', 2, 'closed'], // 2: newer, inactive (rehired elsewhere)
    ['Bo Lin', 1, 'open'], // 3: in Pat's home office
    ['Bo Lin', 2, 'open'], // 4: newer, Pat's other office
    ['Ann Kimball', 1, 'open'], // 5: only a title prefix of "Ann Kim"
  ];
  writeFileSync(
    join(dir, 'migrations/0003_seed.sql'),
    [
      "INSERT INTO offices(name) VALUES ('North'), ('East');",
      ...rows.map(
        ([name, office, status]) =>
          `INSERT INTO accounts(name, office_id, status, opened, balance) VALUES ('${name}', ${office}, '${status}', '2026-01-10', 0);`,
      ),
    ].join('\n'),
  );
  const people = memoryD1(dir);
  const kind = ledgerApp.search![0]!;
  const ids = async (
    prefer: (typeof kind)['prefer'],
    user: string,
    query: string,
  ) => {
    const app: TexoAppConfig = {
      ...ledgerApp,
      search: [{ ...kind, prefer }],
      users: {
        ...ledgerApp.users,
        pat: {
          ...viewer({ accounts: { office_id: [1, 2] } }),
          home: { offices: { name: 'North' } },
        },
      },
    };
    expect(() => validateData(ledger, app)).not.toThrow();
    const api = createTableApi(app, ledger);
    const headers = { 'X-User': user };
    const found = (await (
      await api.search(
        new Request(`https://app.test/api/search?kinds=accounts&${query}`, {
          headers,
        }),
        people,
      )
    ).json()) as { accounts: { rows: Account[] } };
    const list = (await (
      await api(
        new Request(`https://app.test/api/t/accounts?mine=1&${query}`, {
          headers,
        }),
        people,
        'accounts',
      )
    ).json()) as List<Account>;
    const searched = found.accounts.rows.map((a) => a.id);
    // The list's ?q= (the palette's "See all") ranks the same way.
    expect(list.rows.map((a) => a.id)).toEqual(searched.slice(0, 3));
    return searched;
  };
  // Without a hint a tie on the exact name is newest first: the inactive record leads.
  expect(await ids(undefined, 'owner', 'q=ann+kim')).toEqual([2, 1, 5]);
  // With one, the active record leads; the exact name still ranks ahead of the active title prefix.
  const open = { field: 'status', value: 'open' } as const;
  expect(await ids(open, 'owner', 'q=ann+kim')).toEqual([1, 2, 5]);
  expect(await ids([open], 'owner', 'q=ann+kim')).toEqual([1, 2, 5]);
  // 'home' puts the viewer's own office first; a viewer without a home keeps newest first.
  expect(await ids([open, 'home'], 'pat', 'q=bo+lin')).toEqual([3, 4]);
  expect(await ids([open, 'home'], 'owner', 'q=bo+lin')).toEqual([4, 3]);
  // An explicit list sort wins over the ranking.
  const sorted = (await (
    await createTableApi(
      { ...ledgerApp, search: [{ ...kind, prefer: open }] },
      ledger,
    )(
      new Request('https://app.test/api/t/accounts?q=ann+kim&sort=-id', {
        headers: { 'X-User': 'owner' },
      }),
      people,
      'accounts',
    )
  ).json()) as List<Account>;
  expect(sorted.rows.map((a) => a.id)).toEqual([5, 2, 1]);
});

test('search refuses unknown kinds, bad limits and unknown users', async () => {
  expect((await search('owner', 'q=a&kinds=payments')).status).toBe(400);
  expect((await search('owner', 'q=a&limit=21')).status).toBe(400);
  expect((await search('nobody', 'q=a')).status).toBe(401);
});

/** The client against the routes: fetch goes to the table API, each request recorded. */
async function withFetch<T>(run: (requests: string[]) => Promise<T>) {
  const requests: string[] = [];
  const real = globalThis.fetch;
  globalThis.fetch = (async (
    input: string | URL | Request,
    init?: RequestInit,
  ) => {
    const path = String(input);
    requests.push(path);
    return tableApi(
      new Request('https://app.test' + path, init),
      db,
      path.slice('/api/t/'.length).split('?')[0]!,
    );
  }) as typeof fetch;
  try {
    return await run(requests);
  } finally {
    globalThis.fetch = real;
  }
}
type LedgerRows = {
  offices: { id: number; name: string };
  accounts: Account;
  payments: Payment;
};

test('fetchRows reports a read that stopped short of the total as truncated', async () => {
  setSession('owner');
  // One row per request: 50 requests read 50 of the 60 payments.
  const tiny = createClient<LedgerRows>(ledgerApp.users, 1);
  await withFetch(async (requests) => {
    const all = await tiny.fetchRows('payments', { sort: 'amount' });
    expect(all).toHaveLength(50);
    expect(all.total).toBe(60);
    expect(all.truncated).toBe(true);
    expect(requests).toHaveLength(50);
    const narrow = await tiny.fetchRows('payments', { account_id: 1 });
    expect(narrow.length).toBe(narrow.total);
    expect(narrow.truncated).toBe(false);
  });
});

test('fetchRows with limit stops after limit rows and is not truncated; fetchRow resolves null', async () => {
  setSession('owner');
  const client = createClient<LedgerRows>(ledgerApp.users, 3);
  await withFetch(async (requests) => {
    const top = await client.fetchRows('accounts', {
      sort: '-past_due',
      limit: 2,
    });
    expect(top.map((a) => a.name)).toEqual(['Ed', 'Bo']);
    expect(top.total).toBe(7);
    expect(top.truncated).toBe(false);
    expect(requests).toEqual(['/api/t/accounts?sort=-past_due&page=1&limit=2']);
    const five = await client.fetchRows('accounts', { sort: 'id', limit: 5 });
    expect(five.map((a) => a.id)).toEqual([1, 2, 3, 4, 5]);
    expect(five.truncated).toBe(false);
    expect(requests).toHaveLength(3);
    const all = await client.fetchRows('payments', { sort: 'id' });
    expect([all.length, all.total, all.truncated]).toEqual([60, 60, false]);

    setSession('west');
    expect(await client.fetchRow('accounts', 5)).toMatchObject({ name: 'Ed' });
    expect(await client.fetchRow('accounts', 1)).toBeNull();
    expect(await client.fetchRow('accounts', 99)).toBeNull();
    const byOfficeStatus = await client.fetchSum(
      'accounts',
      ['office_id', 'status'],
      { mine: true },
    );
    expect(
      byOfficeStatus.map((s) => [s.key, s.office_id, s.status, s.count]),
    ).toEqual([
      ['3 · closed', 3, 'closed', 1],
      ['3 · open', 3, 'open', 1],
    ]);
  });
});

test('updates and deletes by id stay in the scope: a row outside it is not found and unchanged', async () => {
  const writers = createTableApi(
    {
      ...ledgerApp,
      users: {
        west: { ...viewer({ accounts: { office_id: 3 } }), role: 'editor' },
      },
    },
    { ...ledger, roles: { editor: ['read', 'write', 'delete'] } },
  );
  const own = memoryD1(appDir);
  const send = (method: string, path: string, body?: object) =>
    writers(
      new Request('https://app.test/api/t/' + path, {
        method,
        headers: { 'X-User': 'west' },
        body: body && JSON.stringify(body),
      }),
      own,
      path,
    );
  const balance = async (id: number) =>
    (
      await own
        .prepare('SELECT balance FROM accounts WHERE id=?')
        .bind(id)
        .first<{ balance: number }>()
    )?.balance;
  // Ed (5) is in office 3, Ada (1) in office 1; payment 1 belongs to Ada, payment 5 to Ed.
  expect((await send('PATCH', 'accounts/5', { balance: 1 })).status).toBe(200);
  expect(await balance(5)).toBe(1);
  expect((await send('PATCH', 'accounts/1', { balance: 1 })).status).toBe(404);
  expect(await balance(1)).toBe(100);
  expect((await send('DELETE', 'payments/1')).status).toBe(404);
  expect((await send('DELETE', 'payments/5')).status).toBe(200);
  const left = await own
    .prepare('SELECT id FROM payments WHERE id IN (1, 5)')
    .all<{ id: number }>();
  expect(left.results.map((p) => p.id)).toEqual([1]);
});

test('created and updated values stay in the scope: no row written for, or moved to, records outside it', async () => {
  const writers = createTableApi(
    {
      ...ledgerApp,
      users: {
        west: { ...viewer({ accounts: { office_id: 3 } }), role: 'editor' },
        owner: { ...viewer({}), role: 'editor' },
      },
    },
    { ...ledger, roles: { editor: ['read', 'write'] } },
  );
  const own = memoryD1(appDir);
  const send = async (
    user: string,
    method: string,
    path: string,
    body: object,
  ) => {
    const res = await writers(
      new Request('https://app.test/api/t/' + path, {
        method,
        headers: { 'X-User': user },
        body: JSON.stringify(body),
      }),
      own,
      path,
    );
    return {
      status: res.status,
      ...((await res.json()) as { error?: string }),
    };
  };
  const count = async (table: string) =>
    (
      await own
        .prepare(`SELECT COUNT(*) AS n FROM ${table}`)
        .first<{ n: number }>()
    )?.n;
  const accounts = await count('accounts'),
    payments = await count('payments');
  const scope = 'within your scope (accounts you handle)';
  // A scoped field: only the scope's value; left out of a new row, the row would not be theirs.
  expect(
    await send('west', 'POST', 'accounts', { name: 'Zed', office_id: 1 }),
  ).toEqual({ status: 403, error: `Forbidden: office_id must stay ${scope}` });
  expect(await send('west', 'POST', 'accounts', { name: 'Zed' })).toEqual({
    status: 403,
    error: `Forbidden: office_id must be set ${scope}`,
  });
  expect(
    await send('west', 'PATCH', 'accounts/5', { office_id: 1 }),
  ).toMatchObject({ status: 403 });
  expect(
    await send('west', 'PATCH', 'accounts/5', { office_id: null }),
  ).toMatchObject({ status: 403 });
  // A ref: a row in their scope (Ed, 5, is in office 3; Ada, 1, in office 1); null or left out is not theirs.
  expect(
    await send('west', 'POST', 'payments', { account_id: 1, amount: 9 }),
  ).toEqual({
    status: 403,
    error: 'Forbidden: account_id 1 is not one of yours (accounts you handle)',
  });
  expect(await send('west', 'POST', 'payments', { amount: 9 })).toEqual({
    status: 403,
    error: 'Forbidden: account_id must be one of yours (accounts you handle)',
  });
  expect(
    await send('west', 'PATCH', 'payments/5', { account_id: 1 }),
  ).toMatchObject({ status: 403 });
  expect(await count('accounts')).toBe(accounts);
  expect(await count('payments')).toBe(payments);
  expect(
    await own
      .prepare('SELECT office_id FROM accounts WHERE id = 5')
      .first<{ office_id: number }>(),
  ).toEqual({ office_id: 3 });
  // Inside the scope they write as before; an empty scope writes anywhere, but only to rows that exist.
  expect(
    await send('west', 'POST', 'accounts', { name: 'Zed', office_id: 3 }),
  ).toMatchObject({ status: 201 });
  expect(
    await send('west', 'POST', 'payments', { account_id: 5, amount: 9 }),
  ).toMatchObject({ status: 201 });
  expect(
    await send('west', 'PATCH', 'accounts/5', { balance: 7 }),
  ).toMatchObject({ status: 200 });
  expect(
    await send('owner', 'POST', 'accounts', { name: 'Yu', office_id: 1 }),
  ).toMatchObject({ status: 201 });
  expect(
    await send('owner', 'POST', 'accounts', { name: 'Yu', office_id: 99 }),
  ).toEqual({
    status: 403,
    error: 'Forbidden: office_id 99 is not one of yours (accounts you handle)',
  });
});
