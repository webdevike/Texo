// The assistant's server side through the Worker: every tool runs as the turn's own user (their scope, their role),
// a proposed record change waits for that user's confirm and is checked again then, a clarifying question stays open
// until the next message, and a chat change is refined over rounds.
import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { TexoAppConfig, TexoUser } from './app';
import type { AssistantMessage } from './assistant';
import type { DataConfig } from './data';
import { tablesSql } from './gen';
import { memoryD1 } from './testing';
import { createWorker, type Env } from './worker';

const data: DataConfig = {
  page_limit: 100,
  rate_limit_per_minute: 1000,
  roles: { viewer: ['read'], editor: ['read', 'write'] },
  tables: {
    crews: {
      fields: {
        name: { type: 'text', required: true },
        lead: { type: 'text' },
      },
    },
    jobs: {
      fields: {
        crew_id: { type: 'ref', table: 'crews', required: true },
        title: { type: 'text', required: true },
        hours: { type: 'number', min: 0, max: 100 },
      },
    },
  },
};
const user = (role: string, lead?: string): TexoUser => ({
  name: lead ?? 'Owner',
  title: role,
  role,
  scope: lead ? { crews: { lead } } : {},
  scopeLabel: lead ? 'crews you lead' : 'every crew',
});
const app: TexoAppConfig = {
  name: 'crews',
  title: 'Crews',
  description: 'Jobs per crew',
  apiModule: '@crews/api',
  users: {
    owner: user('editor'),
    sam: user('editor', 'Sam'),
    vic: user('viewer', 'Sam'),
  },
};
const dir = mkdtempSync(join(tmpdir(), 'texo-chat-'));
mkdirSync(join(dir, 'migrations'));
for (const [file, sql] of [
  [
    '0001_platform.sql',
    readFileSync(new URL('./platform.sql', import.meta.url), 'utf8'),
  ],
  ['0002_tables.sql', tablesSql(data)],
  [
    '0003_seed.sql',
    "INSERT INTO crews(name, lead) VALUES ('North', 'Sam'), ('South', 'Rae');\n" +
      "INSERT INTO jobs(crew_id, title, hours) VALUES (1, 'Roof', 10), (1, 'Deck', 4), (2, 'Fence', 7);",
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
  LOOP: { status: null },
};
const worker = createWorker(app, data);

async function call(path: string, as: string | 'watcher', body?: object) {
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
  // The changes API answers its refusals in plain text.
  const json = res.headers.get('Content-Type')?.startsWith('application/json')
    ? await res.json()
    : { error: await res.text() };
  return { status: res.status, json };
}
type Chat = {
  messages: AssistantMessage[];
  turn: { id: string } | null;
  question: { text: string } | null;
};
const chat = async (as: string) => (await call('chat', as)).json as Chat;
/** Sends `text` as `as` and claims the turn as the watcher; returns the turn id. */
async function turn(as: string, text: string) {
  expect((await call('chat', as, { text })).status).toBe(200);
  const pending = (await call('turns/pending', 'watcher')).json;
  expect(pending.user).toBe(as);
  expect(
    (await call('turns/' + pending.id, 'watcher', { action: 'claim' })).status,
  ).toBe(200);
  return pending.id as string;
}
const done = (id: string) => call('turns/' + id, 'watcher', { action: 'done' });

test('one turn at a time per user; only the watcher works on turns', async () => {
  expect((await call('chat', 'sam', { text: 'Hi' })).status).toBe(200);
  expect((await call('chat', 'sam', { text: 'Hello?' })).json.error).toBe(
    'Your assistant is still answering',
  );
  expect((await call('turns/pending', 'sam')).status).toBe(403);
  const pending = (await call('turns/pending', 'watcher')).json;
  expect(pending.history.map((m: { text: string }) => m.text)).toEqual(['Hi']);
  expect(
    (await call('turns/' + pending.id, 'sam', { action: 'claim' })).status,
  ).toBe(403);
  await call('turns/' + pending.id, 'watcher', { action: 'claim' });
  // A turn is answered once.
  expect(
    (await call('turns/' + pending.id, 'watcher', { action: 'claim' })).status,
  ).toBe(409);
  await call('turns/' + pending.id, 'watcher', {
    action: 'say',
    message: { bubbles: ['Hi Sam.', 'What do you need?'] },
  });
  await done(pending.id);
  const after = await chat('sam');
  expect(after.turn).toBeNull();
  expect(after.messages.at(-1)!.bubbles).toEqual([
    'Hi Sam.',
    'What do you need?',
  ]);
  // Each user has their own conversation.
  expect((await chat('owner')).messages).toEqual([]);
});

test("a turn's reads are always in its user's scope, whatever the model asks for", async () => {
  const id = await turn('sam', 'How many hours per crew?');
  const query = (body: object) =>
    call('turns/' + id, 'watcher', { action: 'query', ...body });
  const titles = (await query({ table: 'jobs' })).json.rows.map(
    (r: { title: string }) => r.title,
  );
  expect(titles.sort()).toEqual(['Deck', 'Roof']);
  // Filters narrow within the scope; they cannot widen it.
  expect(
    (await query({ table: 'jobs', filters: { crew_id: 2 } })).json.rows,
  ).toEqual([]);
  expect(
    (await query({ table: 'jobs', filters: { mine: '0' } })).json.rows,
  ).toHaveLength(2);
  expect(
    (await query({ table: 'crews', kind: 'row', id: 2 })).json.row,
  ).toBeNull();
  expect(
    (await query({ table: 'jobs', kind: 'sum', by: ['crew_id'] })).json.rows,
  ).toMatchObject([{ key: 1, count: 2, hours: 14, crew_id_label: 'North' }]);
  expect((await query({ table: 'secrets' })).status).toBe(400);
  await done(id);
});

test('a record change waits for confirm, by its user only, and is checked again then', async () => {
  const id = await turn('sam', 'Give Deck 6 hours');
  const propose = (body: object) =>
    call('turns/' + id, 'watcher', {
      action: 'propose',
      message: { bubbles: ['Here is the change.'] },
      ...body,
    });
  // Outside Sam's scope, unknown fields, or moving a row out of his scope: refused before any card.
  expect(
    (
      await propose({
        op: 'update',
        table: 'jobs',
        id: 3,
        values: { hours: 1 },
        title: 'x',
      })
    ).json.error,
  ).toBe('jobs 3 does not exist or is not yours');
  expect(
    (
      await propose({
        op: 'update',
        table: 'jobs',
        id: 2,
        values: { owner: 'x' },
        title: 'x',
      })
    ).json.error,
  ).toBe('Unknown field jobs.owner');
  expect(
    (
      await propose({
        op: 'update',
        table: 'jobs',
        id: 2,
        values: { crew_id: 2 },
        title: 'x',
      })
    ).json.error,
  ).toContain('crew_id 2 is not one of yours');
  expect(
    (
      await propose({
        op: 'create',
        table: 'crews',
        values: { name: 'West', lead: 'Rae' },
        title: 'x',
      })
    ).json.error,
  ).toContain('lead must stay within your scope');
  const proposed = await propose({
    op: 'update',
    table: 'jobs',
    id: 2,
    values: { hours: 6 },
    title: 'Set Deck to 6 hours',
  });
  expect(proposed.status).toBe(200);
  await done(id);
  const card = (await chat('sam')).messages.at(-1)!.action!;
  expect(card).toMatchObject({
    state: 'proposed',
    op: 'update',
    record: 2,
    changes: [{ field: 'hours', from: 4, to: 6 }],
  });
  // Nothing changed yet.
  const hours = async () =>
    (await env.DB.prepare('SELECT hours FROM jobs WHERE id=2').first<{
      hours: number;
    }>())!.hours;
  expect(await hours()).toBe(4);
  // Someone else cannot confirm it.
  expect(
    (await call('actions/' + card.id, 'owner', { action: 'confirm' })).status,
  ).toBe(403);
  expect(
    (await call('actions/' + card.id, 'sam', { action: 'confirm' })).json.state,
  ).toBe('done');
  expect(await hours()).toBe(6);
  expect(
    (await call('actions/' + card.id, 'sam', { action: 'confirm' })).status,
  ).toBe(409);
  expect((await chat('sam')).messages.at(-1)!.bubbles).toEqual([
    'Done: Set Deck to 6 hours.',
  ]);

  // A record that changed since the proposal is not overwritten.
  const second = await turn('sam', 'Now 8');
  await call('turns/' + second, 'watcher', {
    action: 'propose',
    message: { bubbles: [] },
    op: 'update',
    table: 'jobs',
    id: 2,
    values: { hours: 8 },
    title: 'Set Deck to 8 hours',
  });
  await done(second);
  await env.DB.prepare('UPDATE jobs SET hours=5 WHERE id=2').run();
  const stale = (await chat('sam')).messages.at(-1)!.action!;
  expect(
    (await call('actions/' + stale.id, 'sam', { action: 'confirm' })).json,
  ).toMatchObject({
    state: 'failed',
    error: 'The record changed since I proposed this; ask me again',
  });
  expect(await hours()).toBe(5);
});

test("a viewer's assistant cannot propose record changes", async () => {
  const id = await turn('vic', 'Set Roof to 2 hours');
  const res = await call('turns/' + id, 'watcher', {
    action: 'propose',
    op: 'update',
    table: 'jobs',
    id: 1,
    values: { hours: 2 },
    title: 'Set Roof to 2 hours',
  });
  expect(res.status).toBe(403);
  expect(res.json.error).toBe('Your role (viewer) cannot change records');
  await done(id);
});

test('a clarifying question stays open until the next message answers it', async () => {
  const id = await turn('owner', 'Show me the hours');
  await call('turns/' + id, 'watcher', {
    action: 'say',
    message: {
      question: {
        text: 'Per crew or per job?',
        options: [{ label: 'Per crew' }, { label: 'Per job' }],
      },
    },
  });
  await done(id);
  expect((await chat('owner')).question).toMatchObject({
    text: 'Per crew or per job?',
    answer: null,
  });
  const answered = await turn('owner', 'Per crew');
  const after = await chat('owner');
  expect(after.question).toBeNull();
  expect(after.messages.findLast((m) => m.question)!.question!.answer).toBe(
    'Per crew',
  );
  expect((await call('turns/pending', 'watcher')).json).toBeNull();
  await done(answered);
});

test("a change's ready round and its publish link to the page it made", async () => {
  const id = await turn('owner', 'Add a top crews page');
  const change = (
    await call('turns/' + id, 'watcher', {
      action: 'change',
      title: 'Top crews page',
      prompt: 'Add a page ranking crews by hours',
      message: { bubbles: ['On it.'] },
    })
  ).json.id as string;
  await done(id);
  const watch = (body: object) => call(change, 'watcher', body);
  await watch({ action: 'claim' });
  // A path that is not a page path is refused.
  expect(
    (
      await watch({
        action: 'ready',
        url: '/v/dddddddddddd',
        opens: { path: '/api/x', title: 'Top crews' },
      })
    ).status,
  ).toBe(400);
  await watch({
    action: 'ready',
    url: '/v/dddddddddddd',
    summary: 'Made the Top crews page.',
    opens: { path: '/top-crews', title: 'Top crews' },
  });
  const link = { label: 'Open Top crews', to: '/top-crews' };
  expect((await chat('owner')).messages.at(-1)).toMatchObject({
    round: 1,
    link,
  });
  expect((await call(change, 'owner', { action: 'approve' })).status).toBe(200);
  await watch({ action: 'publish' });
  await watch({
    action: 'done',
    commit: 'a'.repeat(40),
    build: 'e'.repeat(12),
  });
  const note = (await chat('owner')).messages.at(-1)!;
  expect(note).toMatchObject({
    bubbles: ['Published. It is part of your app now.'],
    change: { id: change, state: 'live' },
    link,
  });
});

test('a chat change is a draft refined over rounds, stepped back, then published', async () => {
  const id = await turn('sam', 'Add an hours chart');
  const started = await call('turns/' + id, 'watcher', {
    action: 'change',
    title: 'Hours chart on Overview',
    prompt: 'Add a bar chart of hours per crew to Overview',
    message: { bubbles: ['On it.'] },
  });
  const change = started.json.id as string;
  await done(id);
  const watch = (body: object) => call(change, 'watcher', body);
  await watch({ action: 'claim' });
  await watch({ action: 'step', step: 'building' });
  expect((await chat('sam')).messages.at(-1)!.change).toMatchObject({
    state: 'editing',
    status: 'Building it',
  });
  await watch({
    action: 'ready',
    url: '/v/aaaaaaaaaaaa',
    summary: 'Added an hours chart.',
    next: 'Make it bigger',
  });
  let last = (await chat('sam')).messages.at(-1)!;
  expect(last).toMatchObject({
    round: 1,
    bubbles: ['Added an hours chart. Flip **Current | New** below to compare.'],
  });
  expect(last.replies!.map((r) => r.label)).toEqual([
    'Publish',
    'Keep refining',
    'Discard',
    'Make it bigger',
  ]);

  // Round 2 from the chat.
  const refine = await turn('sam', 'Make it bigger');
  expect(
    (
      await call('turns/' + refine, 'watcher', {
        action: 'revise',
        prompt: 'Make the chart taller',
        message: { bubbles: ['Making it bigger.'] },
      })
    ).json.state,
  ).toBe('revising');
  await done(refine);
  // While a round is made the draft cannot be published.
  expect((await call(change, 'sam', { action: 'approve' })).status).toBe(409);
  await watch({
    action: 'ready',
    url: '/v/bbbbbbbbbbbb',
    summary: 'Made the chart taller.',
  });
  // Round 3 fails: round 2 stays the draft, still in preview.
  const again = await turn('sam', 'Use red');
  await call('turns/' + again, 'watcher', {
    action: 'revise',
    prompt: 'Make the bars red',
    message: { bubbles: [] },
  });
  await done(again);
  await watch({ action: 'fail', error: 'Layer guard: red is not a token' });
  last = (await chat('sam')).messages.at(-1)!;
  // Why it failed is said once, on the card; the bubble only says the draft did not change.
  expect(last.bubbles).toEqual(['Your draft is unchanged.']);
  expect(last.change).toMatchObject({
    state: 'preview',
    error: 'Layer guard: red is not a token',
    status:
      "I couldn't make round 3: Layer guard: red is not a token. Round 2 is still your draft.",
  });
  expect((await call(change, 'watcher')).json.url).toBe('/v/bbbbbbbbbbbb');
  // Back to round 1, from the card.
  expect(
    (await call(change, 'sam', { action: 'revise', n: 1 })).json.state,
  ).toBe('revising');
  expect((await chat('sam')).messages.at(-1)!.bubbles).toEqual([
    'Going back to round 1.',
  ]);
  await watch({ action: 'ready', url: '/v/cccccccccccc' });
  last = (await chat('sam')).messages.at(-1)!;
  // The next round clears the failed one's error.
  expect(last.change).toMatchObject({
    error: null,
    status: 'Ready to compare',
  });
  expect(last.change!.rounds.map((r) => r.prompt)).toEqual([
    'Hours chart on Overview',
    'Make the chart taller',
    'Back to round 1',
  ]);
  // Published on the user's words.
  const ship = await turn('sam', 'Ship it');
  expect(
    (
      await call('turns/' + ship, 'watcher', {
        action: 'decide',
        decision: 'publish',
        message: { bubbles: ['Publishing.'] },
      })
    ).json.state,
  ).toBe('approved');
  await done(ship);
  // Another change cannot start while this one runs.
  const other = await turn('sam', 'Also add a page');
  expect(
    (
      await call('turns/' + other, 'watcher', {
        action: 'change',
        title: 'A page',
        prompt: 'Add a page',
      })
    ).status,
  ).toBe(409);
  await done(other);
});

test("a turn's steps go with the bubbles they came before, live and once done", async () => {
  const id = await turn('owner', 'Which crew logged the most hours?');
  const post = (body: object) => call('turns/' + id, 'watcher', body);
  const thought = (text: string, state = 'done') => ({
    type: 'reasoning',
    text,
    state,
  });
  const query = {
    type: 'tool-query',
    toolCallId: 'query-1',
    state: 'output-available',
    title: 'jobs: totals by crew_id',
    output: '2 rows',
  };
  /** This turn's replies: the messages after the question. */
  const replies = async () => {
    const { messages } = await chat('owner');
    return messages.slice(messages.findLastIndex((m) => m.role === 'user') + 1);
  };
  // Step 1 thinks, says it will look, then queries.
  await post({ action: 'partial', parts: [thought('Sum hours per crew.')] });
  await post({ action: 'say', message: { bubbles: ['Let me pull that.'] } });
  await post({
    action: 'partial',
    parts: [thought('Sum hours per crew.'), query],
  });
  // While step 2 thinks, the query shows live under the first reply, which is done with its own thought.
  await post({
    action: 'partial',
    parts: [
      thought('Sum hours per crew.'),
      query,
      thought('North', 'streaming'),
    ],
    message: { bubbles: ['North logged'] },
  });
  const [first, second] = await replies();
  expect(first).toMatchObject({ bubbles: ['Let me pull that.'] });
  expect(first!.activity).toMatchObject({
    parts: [{ text: 'Sum hours per crew.' }],
    live: false,
  });
  expect(first!.activity!.seconds).toBeNumber();
  expect(second).toMatchObject({ bubbles: ['North logged'], streaming: true });
  expect(second!.activity).toMatchObject({
    parts: [query, { text: 'North', state: 'streaming' }],
    live: true,
  });
  // The final answer replaces the reply being written and keeps its steps; the turn ends.
  const all = [
    thought('Sum hours per crew.'),
    query,
    thought('North has the most.'),
  ];
  await post({
    action: 'say',
    message: { bubbles: ['North logged the most: **14 hours**.'] },
  });
  await post({ action: 'done', parts: all });
  const after = await replies();
  expect(after.map((m) => m.bubbles)).toEqual([
    ['Let me pull that.'],
    ['North logged the most: **14 hours**.'],
  ]);
  expect(after[0]!.activity!.parts).toMatchObject([
    { text: 'Sum hours per crew.' },
  ]);
  expect(after[1]!.activity).toMatchObject({
    parts: [query, { text: 'North has the most.', state: 'done' }],
    live: false,
  });
});

test('while the change loop is stopped, open turns fail in their chat and new ones are refused, until it runs', async () => {
  const cut = await turn('owner', 'How many hours?'); // running when the loop stops
  expect((await call('chat', 'vic', { text: 'Which jobs?' })).status).toBe(200); // queued
  const reason =
    'Ask AI is not running: its change loop stopped and restarts in a few seconds. Ask again then.';
  expect((await call('loop', 'sam', { state: 'stopped', reason })).status).toBe(
    403,
  );
  expect(
    (await call('loop', 'watcher', { state: 'stopped', reason })).json,
  ).toEqual({
    ok: true,
  });
  for (const as of ['owner', 'vic']) {
    const after = (await call('chat', as)).json as Chat & {
      loop: { state: string; reason: string } | null;
    };
    expect(after.turn).toBeNull();
    expect(after.messages.at(-1)!.bubbles).toEqual([reason]);
    expect(after.loop).toEqual({ state: 'stopped', reason });
  }
  expect(
    (await call('turns/' + cut, 'watcher', { action: 'done' })).status,
  ).toBe(409);
  const refused = await call('chat', 'vic', { text: 'Hello?' });
  expect(refused).toEqual({ status: 503, json: { error: reason } });
  // Running again (the restarted loop said so): turns are taken and the panel shows nothing.
  await call('loop', 'watcher', { state: 'running' });
  expect((await call('chat', 'vic')).json.loop).toBeNull();
  await done(await turn('vic', 'Hello?'));
});
