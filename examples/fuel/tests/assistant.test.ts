// Each user's assistant on the local stage, end to end on 127.0.0.1 with stand-ins for both models (the chat model and
// the change agent): a data question answered from Sam's own rows, a draft refined over three rounds then published, a
// record change that waits for his confirm (and one outside his scope refused), and a clarifying question answered by
// tapping an option in the panel. Runs in a throwaway Git checkout of the app inside this folder, like local.test.ts.
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { chromium } from 'playwright';
import type { AssistantMessage } from '@texo/platform/assistant';
import { buildLayers } from '@texo/platform/build';
import {
  localTarget,
  serveLocal,
  type LocalServer,
} from '@texo/platform/local';
import type { TurnModel, TurnStep } from '@texo/platform/turn';
import { createWatcher, type Agent, type Watcher } from '@texo/platform/watch';
import app from '../texo.app';
import { config } from '../config/tables.gen';

// Git hooks export GIT_DIR and friends (see local.test.ts).
for (const key of Object.keys(process.env))
  if (key.startsWith('GIT_')) delete process.env[key];

const appDir = new URL('..', import.meta.url).pathname;
const copy = mkdtempSync(appDir + '.test-') + '/';
for (const path of [
  'texo.app.ts',
  'api.gen.ts',
  '.gitignore',
  'config',
  'migrations',
  'base',
  'users',
])
  cpSync(appDir + path, copy + path, { recursive: true });
const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: copy, encoding: 'utf8' });
git('init', '-q', '-b', 'main');
git('config', 'user.name', 'Texo test');
git('config', 'user.email', 'test@texo.invalid');
git('config', 'core.hooksPath', '.git/hooks');
git('add', '-A');
git('commit', '-q', '-m', 'chore: the app');

/** What the chat model was sent, per call, and what the change agent was sent. */
const inputs: string[] = [];
const agentInputs: string[] = [];
/** The chat model's next steps, by the message it answers; each call takes the next step of its script. */
const scripts = new Map<string, TurnStep[]>();
const lastMessage = (input: string) =>
  [...input.matchAll(/^Sam: (.*)$/gm)].at(-1)?.[1] ?? '';
/** The chat model's thinking summary, by the message it answers: sent once, on its first step. */
const thoughts = new Map<string, string>();
const model: TurnModel = (input, _onPartial, onThinking) => {
  inputs.push(input);
  const message = lastMessage(input);
  const step = scripts.get(message)?.shift();
  if (!step) throw Error('No scripted step for: ' + message);
  const thought = thoughts.get(message);
  if (thought) onThinking?.(thought);
  thoughts.delete(message);
  return step;
};
const base = readFileSync(appDir + 'base/Trucks.tsx', 'utf8');
/** Each round retitles Sam's Trucks page; the agent returns the page as it should be after the round. */
const titles = [
  'Trucks: round 1',
  'Trucks: round 2 (taller)',
  'Trucks: round 3',
];
const agent: Agent = (input) => {
  agentInputs.push(input);
  const title = titles[agentInputs.length - 1]!;
  return {
    files: [
      {
        path: 'users/sam/Trucks.tsx',
        source: base.replace('title="Trucks"', `title="${title}"`),
      },
    ],
    summary: `Retitled your Trucks page to "${title}".`,
    next: 'Add a fleet column',
  };
};

let server: LocalServer;
let watcher: Watcher;
beforeAll(async () => {
  process.chdir(copy);
  await buildLayers(app, { versions: false });
  server = serveLocal(app, config, { appDir: copy, port: 0 });
  watcher = createWatcher(app, {
    target: localTarget(app, server.origin, server.token),
    agent,
    turnModel: model,
    data: config,
    today: '2026-12-17',
  });
  await watcher.start();
}, 120_000);
afterAll(() => {
  server.stop();
  process.chdir(appDir);
  rmSync(copy, { recursive: true, force: true });
});

async function call<T>(path: string, user: string, body?: object) {
  const res = await fetch(server.origin + '/api/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'X-User': user, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  expect(res.status).toBe(200);
  return (await res.json()) as T;
}
type Chat = {
  messages: AssistantMessage[];
  turn: unknown;
  question: { text: string } | null;
  change: { id: string; state: string } | null;
};
const chat = () => call<Chat>('chat', 'sam');
/** Sam sends `text`; the watcher answers it (and runs whatever change it started, when `then` polls more). */
async function ask(text: string, steps: TurnStep[]) {
  scripts.set(text, steps);
  await call('chat', 'sam', { text });
  expect(await watcher.poll()).toBe(true);
  expect(scripts.get(text)).toEqual([]);
  return chat();
}

test("a data question is answered from Sam's own rows, with a chart built from them", async () => {
  thoughts.set(
    'Which of my trucks overspent this month?',
    'Sum the savings per truck since the 1st.',
  );
  const after = await ask('Which of my trucks overspent this month?', [
    {
      say: ['Let me check.'],
      query: {
        table: 'invoices',
        kind: 'sum',
        by: ['truck_id'],
        filters: { date_from: '2026-12-01' },
        sort: '-savings',
      },
    },
    {
      say: ['**T-05** overspent the most this month.'],
      show: {
        query: 1,
        kind: 'bar',
        x: 'truck_id_label',
        columns: [
          { key: 'truck_id_label', label: 'Truck' },
          { key: 'savings', label: 'Overpaid', format: 'currency' },
        ],
      },
      replies: ['Show T-05 fills', 'Last 90 days'],
    },
  ]);
  // The model knows whose assistant it is and that reads are scoped.
  expect(inputs[0]).toContain('You serve Sam (dispatcher), role editor');
  expect(inputs[0]).toContain('"trucks you dispatch"');
  // The read came back in Sam's scope only, trucks by name.
  expect(inputs[1]).toContain('"truck_id_label":"T-05"');
  const reply = after.messages.at(-1)!;
  expect(after.messages.map((m) => m.bubbles.join(' '))).toContain(
    'Let me check.',
  );
  expect(reply.bubbles).toEqual(['**T-05** overspent the most this month.']);
  expect(reply.replies!.map((r) => r.label)).toEqual([
    'Show T-05 fills',
    'Last 90 days',
  ]);
  if (reply.data?.kind !== 'chart') throw Error('Expected a chart');
  const trucks = reply.data.rows.map((r) => r.truck_id_label);
  expect(trucks.length).toBeGreaterThan(0);
  const sams = (
    await call<{ rows: { name: string }[] }>('t/trucks?mine=1&limit=100', 'sam')
  ).rows.map((t) => t.name);
  for (const truck of trucks) expect(sams).toContain(String(truck));
  // What it did goes with the bubbles it came before, folded once done: its thought above "Let me check.", the query
  // with its row count above the answer.
  const [check, answer] = after.messages.filter((m) => m.activity);
  expect(check!.bubbles).toEqual(['Let me check.']);
  expect(answer).toBe(reply);
  for (const m of [check!, answer!]) {
    expect(m.activity!.live).toBe(false);
    expect(m.activity!.seconds).toBeNumber();
  }
  expect(check!.activity!.parts).toMatchObject([
    {
      type: 'reasoning',
      text: 'Sum the savings per truck since the 1st.',
      state: 'done',
    },
  ]);
  expect(answer!.activity!.parts).toMatchObject([
    {
      type: 'tool-query',
      state: 'output-available',
      title:
        'invoices: totals by truck_id, date from 2026-12-01, sorted by -savings',
      output: `${trucks.length} row${trucks.length === 1 ? '' : 's'}`,
    },
  ]);
});

test('a draft is refined over three rounds, then published on his word', async () => {
  let after = await ask('Retitle my Trucks page', [
    {
      say: ['On it: a draft you can compare first.'],
      change: {
        title: 'Retitle Trucks',
        instruction: 'Retitle the Trucks page for this user',
      },
    },
  ]);
  const id = after.change!.id;
  await watcher.poll(); // round 1: agent, build, preview
  after = await chat();
  expect(after.change).toMatchObject({ id, state: 'preview' });
  // The builder got the instruction, not the title.
  expect(agentInputs[0]).toContain(
    'Requested: "Retitle the Trucks page for this user"',
  );
  // The round links the page it changed.
  const trucks = { label: 'Open Trucks', to: '/trucks' };
  expect(after.messages.at(-1)).toMatchObject({
    round: 1,
    bubbles: [
      'Retitled your Trucks page to "Trucks: round 1". Flip **Current | New** below to compare.',
    ],
    link: trucks,
  });

  for (const [n, ask_] of [
    [2, 'Make it taller'],
    [3, 'Now say round 3'],
  ] as const) {
    after = await ask(ask_, [
      { say: ['Sure.'], revise: `Round ${n}: ${ask_}` },
    ]);
    expect(after.change!.state).toBe('revising');
    await watcher.poll();
    // The refinement saw the draft as it stood after the previous round.
    expect(agentInputs[n - 1]).toContain(titles[n - 2]!);
    expect(agentInputs[n - 1]).toContain(`round ${n}`);
  }
  after = await chat();
  const card = after.messages.at(-1)!.change!;
  expect(card.rounds.map((r) => r.n)).toEqual([1, 2, 3]);
  expect(card.status).toBe('Ready to compare');
  const preview = await call<{ url: string }>(id, 'sam');
  expect(
    await (await fetch(server.origin + preview.url + '/u/sam.js')).text(),
  ).toContain(titles[2]);
  // Nothing is live yet.
  expect(git('status', '--porcelain')).toBe('');
  expect(git('log', '-1', '--format=%s')).toBe('chore: the app\n');

  await ask('Ship it', [{ say: ['Publishing it now.'], decide: 'publish' }]);
  await watcher.poll(); // publish
  after = await chat();
  expect(after.change).toBeNull();
  expect(after.messages.at(-1)).toMatchObject({
    bubbles: ['Published. It is part of your app now.'],
    link: trucks,
  });
  expect(git('log', '-1', '--format=%s')).toBe(`feat(sam): publish ${id}\n`);
  expect(git('show', 'HEAD:users/sam/Trucks.tsx')).toContain(titles[2]);
  expect(git('log', '-1', '--format=%b')).toContain('Request: Retitle Trucks');
}, 60_000);

test("a record change waits for Sam's confirm; one outside his scope is refused", async () => {
  // T-02 is dispatched by someone else: the Worker refuses, and the model hears why.
  let after = await ask('Set T-02 tank to 260', [
    {
      say: [],
      action: {
        op: 'update',
        table: 'trucks',
        id: 2,
        values: { tank_gal: 260 },
        title: 'Set T-02 tank size to 260 gal',
      },
    },
    { say: ["T-02 isn't one of your trucks, so I can't change it."] },
  ]);
  expect(inputs.at(-1)).toContain(
    '[propose refused] trucks 2 does not exist or is not yours',
  );
  expect(after.messages.at(-1)!.action).toBeUndefined();

  after = await ask('Set T-05 tank to 260', [
    {
      say: ['Here is the change. Confirm to apply it.'],
      action: {
        op: 'update',
        table: 'trucks',
        id: 5,
        values: { tank_gal: 260 },
        title: 'Set T-05 tank size to 260 gal',
      },
    },
  ]);
  const action = after.messages.at(-1)!.action!;
  expect(action).toMatchObject({
    state: 'proposed',
    changes: [{ field: 'tank_gal', from: 250, to: 260 }],
  });
  const tank = async () =>
    (await call<{ tank_gal: number }>('t/trucks/5', 'sam')).tank_gal;
  expect(await tank()).toBe(250);

  // Sam confirms on the card in the panel.
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => localStorage.setItem('user', 'sam'));
    await page.goto(server.origin + '/trucks');
    await page.getByRole('button', { name: 'Ask AI', exact: true }).click();
    const panel = page.getByRole('complementary', { name: 'Ask AI' });
    await panel.getByText('Set T-05 tank size to 260 gal').waitFor();
    await panel.getByRole('button', { name: 'Confirm' }).click();
    await panel.getByText('Done: Set T-05 tank size to 260 gal.').waitFor();
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
  expect(await tank()).toBe(260);
}, 60_000);

test('a clarifying question stays above the input until Sam taps an answer', async () => {
  let after = await ask('Compare my trucks', [
    {
      say: [],
      ask: {
        question: 'Compare them on what?',
        options: [
          {
            label: 'Overpaid',
            description: 'What a fair price would have saved',
          },
          { label: 'Gallons' },
        ],
      },
    },
  ]);
  expect(after.question).toMatchObject({ text: 'Compare them on what?' });
  scripts.set('Overpaid', [{ say: ['T-05 overpaid the most.'] }]);

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => localStorage.setItem('user', 'sam'));
    await page.goto(server.origin + '/trucks');
    await page.getByRole('button', { name: 'Ask AI', exact: true }).click();
    const panel = page.getByRole('complementary', { name: 'Ask AI' });
    const card = panel.getByRole('group', { name: 'Compare them on what?' });
    await card.waitFor();
    await card.getByRole('radio', { name: /Overpaid/ }).click();
    await panel.getByRole('status').filter({ hasText: 'Thinking…' }).waitFor();
    expect(await watcher.poll()).toBe(true);
    await panel.getByText('T-05 overpaid the most.').waitFor();
    expect(await card.count()).toBe(0);
  } finally {
    await browser.close();
  }
  after = await chat();
  expect(after.question).toBeNull();
  expect(after.messages.at(-2)!.text).toBe('Overpaid');
}, 60_000);
