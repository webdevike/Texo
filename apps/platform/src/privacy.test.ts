// What the model may see in `redacted` (privacy.ts through the Worker): a computed field reading another table's
// personal field is personal, a personal value cannot be worked out by ranges, word search or sort, a personal value
// typed in any case (letters beyond ASCII included) reaches the model as a placeholder, and only a role that reads
// sees placeholders filled in.
import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { TexoAppConfig } from './app';
import type { AssistantMessage } from './assistant';
import type { DataConfig } from './data';
import { tablesSql } from './gen';
import { piiFields } from './privacy';
import { memoryD1 } from './testing';
import { createWorker, type Env } from './worker';

const data: DataConfig = {
  page_limit: 100,
  rate_limit_per_minute: 1000,
  roles: { editor: ['read', 'write'], clerk: ['write'] },
  tables: {
    customers: {
      fields: {
        name: { type: 'text', required: true, pii: true },
        dob: { type: 'date', pii: true },
        credit: { type: 'number', pii: true },
        city: { type: 'text' },
      },
    },
    invoices: {
      fields: {
        customer_id: { type: 'ref', table: 'customers', required: true },
        amount: { type: 'number', required: true },
      },
      computed: {
        cust_credit:
          '(SELECT c.credit FROM customers c WHERE c.id = invoices.customer_id)',
      },
    },
  },
};
const app: TexoAppConfig = {
  name: 'ledger',
  title: 'Ledger',
  description: 'Invoices per customer',
  apiModule: '@ledger/api',
  users: {
    owner: {
      name: 'Owner',
      title: 'owner',
      role: 'editor',
      scope: {},
      scopeLabel: 'everyone',
    },
    clerk: {
      name: 'Clerk',
      title: 'clerk',
      role: 'clerk',
      scope: {},
      scopeLabel: 'everyone',
    },
  },
  search: [
    { table: 'customers', label: 'Customers', path: '/c/:id', title: '{name}' },
  ],
};
const dir = mkdtempSync(join(tmpdir(), 'texo-privacy-'));
mkdirSync(join(dir, 'migrations'));
for (const [file, sql] of [
  [
    '0001_platform.sql',
    readFileSync(new URL('./platform.sql', import.meta.url), 'utf8'),
  ],
  ['0002_tables.sql', tablesSql(data)],
  [
    '0003_seed.sql',
    "INSERT INTO customers(name, dob, credit, city) VALUES ('José Ñúñez', '1981-04-17', 73123, 'Austin');\n" +
      'INSERT INTO invoices(customer_id, amount) VALUES (1, 100), (1, 50);',
  ],
  [
    '0004_assistant.sql',
    readFileSync(new URL('./assistant.sql', import.meta.url), 'utf8'),
  ],
  [
    '0005_activity.sql',
    readFileSync(new URL('./activity.sql', import.meta.url), 'utf8'),
  ],
  [
    '0006_spec.sql',
    readFileSync(new URL('./spec.sql', import.meta.url), 'utf8'),
  ],
  [
    '0007_parts.sql',
    readFileSync(new URL('./parts.sql', import.meta.url), 'utf8'),
  ],
])
  writeFileSync(join(dir, 'migrations', file!), sql!);
const env: Env = {
  DB: memoryD1(dir),
  ASSETS: { fetch: async () => new Response('', { status: 404 }) },
  WATCHER: 'token',
  STAGE: 'local',
};
const worker = createWorker(app, data);

async function call(path: string, as: string, body?: object) {
  const res = await worker.fetch(
    new Request('http://texo.test/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(as === 'watcher'
          ? { Authorization: 'Bearer token' }
          : { 'X-User': as }),
      },
      body: body && JSON.stringify(body),
    }),
    env,
  );
  return { status: res.status, json: await res.json() };
}
/** `as` sends `text`; the watcher claims the turn. Returns the turn as the watcher got it. */
async function turn(as: string, text: string) {
  await call('chat', as, { text });
  const pending = (await call('turns/pending', 'watcher')).json;
  await call('turns/' + pending.id, 'watcher', { action: 'claim' });
  return pending as { id: string; history: { text: string }[] };
}
const secrets = ['josé', 'ñúñez', '1981-04-17', '73123', '146246'];
const leaks = (body: unknown) =>
  secrets.filter((s) => JSON.stringify(body).toLowerCase().includes(s));

test("a computed field reading another table's personal field is personal", async () => {
  expect([...piiFields(data, 'invoices')]).toEqual(['cust_credit']);
  const t = await turn('owner', 'Invoices?');
  const query = (body: object) =>
    call('turns/' + t.id, 'watcher', { action: 'query', ...body });
  for (const q of [
    { table: 'invoices' },
    { table: 'invoices', kind: 'sum', by: ['customer_id'] },
    { table: 'invoices', kind: 'row', id: 1 },
    { table: 'customers' },
    { table: 'customers', kind: 'sum', by: ['city'] },
  ]) {
    const res = await query(q);
    expect(res.status).toBe(200);
    expect(leaks(res.json)).toEqual([]);
  }
  expect((await query({ table: 'invoices' })).json.rows[0]).toMatchObject({
    amount: 100,
    cust_credit: '«invoices_1.cust_credit»',
  });
  await call('turns/' + t.id, 'watcher', { action: 'done' });
});

test('ranges, word search and sort on a personal field are refused to the model', async () => {
  const t = await turn('owner', 'Who?');
  const query = (body: object) =>
    call('turns/' + t.id, 'watcher', { action: 'query', ...body });
  expect(
    (await query({ table: 'customers', filters: { dob_to: '1990-01-01' } }))
      .json.error,
  ).toBe('dob is private: filter it by equality only');
  expect(
    (await query({ table: 'customers', filters: { q: 'Jo' } })).json.error,
  ).toBe('A word search of customers reads private fields');
  expect(
    (await query({ table: 'customers', sort: '-credit' })).json.error,
  ).toBe('credit is private: it cannot be sorted on');
  // Equality by placeholder and on other fields still work.
  expect(
    (
      await query({
        table: 'invoices',
        kind: 'sum',
        by: ['customer_id'],
        filters: { customer_id: 1 },
      })
    ).json.rows,
  ).toMatchObject([{ key: 1, count: 2, amount: 150 }]);
  expect(
    (
      await query({
        table: 'customers',
        filters: { name: '«customers_1.name»', city: 'Austin' },
      })
    ).json.total,
  ).toBe(1);
  await call('turns/' + t.id, 'watcher', { action: 'done' });
});

test('a personal value typed in another case, beyond ASCII, reaches the model as a placeholder', async () => {
  const t = await turn('owner', 'What does JOSÉ ÑÚÑEZ owe?');
  expect(t.history.at(-1)!.text).toBe('What does «customers_1.name» owe?');
  expect(leaks(t.history)).toEqual([]);
  await call('turns/' + t.id, 'watcher', { action: 'done' });
});

test('placeholders are filled in only for a role that reads', async () => {
  const text = 'What is «customers_1.credit»?';
  const t = await turn('clerk', text);
  await call('turns/' + t.id, 'watcher', { action: 'done' });
  const clerk = (await call('chat', 'clerk')).json as {
    messages: AssistantMessage[];
  };
  expect(clerk.messages.at(-1)!.text).toBe(text);
  const u = await turn('owner', text);
  await call('turns/' + u.id, 'watcher', { action: 'done' });
  const owner = (await call('chat', 'owner')).json as {
    messages: AssistantMessage[];
  };
  expect(owner.messages.at(-1)!.text).toBe('What is 73123?');
});

test("a turn's steps show live, filled in for its user, and stay once it is done", async () => {
  const t = await turn('owner', 'How much credit has José?');
  const activity = async () =>
    (
      (await call('chat', 'owner')).json as { messages: AssistantMessage[] }
    ).messages.at(-1)!.activity!;
  // Claimed: the reply shows at once as live activity, before any step.
  expect(await activity()).toMatchObject({ parts: [], live: true });
  const query = {
    type: 'tool-query',
    toolCallId: 'query-1',
    state: 'output-available',
    title: 'Query customers: «customers_1.credit»',
    input: { table: 'customers', filters: { name: '«customers_1.name»' } },
    output: '1 row',
  };
  await call('turns/' + t.id, 'watcher', {
    action: 'partial',
    // A thought cut off inside a placeholder waits for the rest.
    parts: [
      {
        type: 'reasoning',
        text: 'Their credit is «customers_1.cr',
        state: 'streaming',
      },
      query,
    ],
  });
  const live = await activity();
  expect(live.live).toBe(true);
  expect(live.parts[0]).toMatchObject({ text: 'Their credit is ' });
  expect(live.parts[1]).toMatchObject({
    title: 'Query customers: 73123',
    input: { filters: { name: 'José Ñúñez' } },
  });
  await call('turns/' + t.id, 'watcher', {
    action: 'done',
    parts: [
      {
        type: 'reasoning',
        text: 'Their credit is «customers_1.credit».',
        state: 'done',
      },
      query,
    ],
  });
  // Done with nothing said after the steps: they stay, folded with how long the turn worked.
  const after = await activity();
  expect(after.live).toBe(false);
  expect(after.seconds).toBeNumber();
  expect(after.parts[0]).toMatchObject({ text: 'Their credit is 73123.' });
  expect(after.parts).toHaveLength(2);
});
