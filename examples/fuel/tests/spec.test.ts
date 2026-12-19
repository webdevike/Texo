// The builder's spec path on the local stage, with stand-ins for the models and the real build: an ask the spec
// language covers becomes a slot spec in the user's layer and a preview without the TSX checks; NEEDS_CODE and a spec
// the spec gate refuses fall back to the code builder, and no refused spec reaches a preview.
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { buildLayers } from '@texo/platform/build';
import {
  localTarget,
  serveLocal,
  type LocalServer,
} from '@texo/platform/local';
import type { TurnModel, TurnStep } from '@texo/platform/turn';
import {
  createWatcher,
  type Agent,
  type SpecAgent,
  type Watcher,
} from '@texo/platform/watch';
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
// The app's own type check (the code path's gate), one folder deeper.
writeFileSync(
  copy + 'tsconfig.json',
  readFileSync(appDir + 'tsconfig.json', 'utf8').replace(
    '"../../tsconfig.base.json"',
    '"../../../tsconfig.base.json"',
  ),
);
const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: copy, encoding: 'utf8' });
git('init', '-q', '-b', 'main');
git('config', 'user.name', 'Texo test');
git('config', 'user.email', 'test@texo.invalid');
git('config', 'core.hooksPath', '.git/hooks');
git('add', '-A');
git('commit', '-q', '-m', 'chore: the app');

const chart = `root = Blocks("Overview", "after-chart", [sec])
sec = Section("Overpaid per truck", [chart])
chart = Chart("bar", byTruck, "truck.name", [Series("savings", "Overpaid")], "-savings", 12, "currency")
byTruck = Join(Totals("invoices", "truck_id", null, $range), "trucks", "truck_id", "truck")`;
const page = readFileSync(appDir + 'base/Trucks.tsx', 'utf8').replace(
  'title="Trucks"',
  'title="Trucks (code)"',
);

let specAnswers: string[] = [];
const specInputs: string[] = [];
const specAgent: SpecAgent = async (input, onPartial) => {
  specInputs.push(input);
  const answer = specAnswers.shift();
  if (answer === undefined) throw Error('No scripted spec answer');
  onPartial?.(answer.split('\n').slice(0, 2).join('\n'));
  // The progress post is fire-and-forget (as in gate.test.ts): give it a moment to land before reading the card.
  await Bun.sleep(300);
  await card();
  return answer;
};
let codeCalls = 0;
const agent: Agent = () => {
  codeCalls++;
  return {
    files: [{ path: 'users/sam/Trucks.tsx', source: page }],
    summary: 'Retitled your Trucks page.',
  };
};
let steps: TurnStep[] = [];
const model: TurnModel = () => {
  const step = steps.shift();
  if (!step) throw Error('No scripted step');
  return step;
};

let server: LocalServer;
let watcher: Watcher;
const activity: string[] = [];
beforeAll(async () => {
  process.chdir(copy);
  await buildLayers(app, { versions: false });
  server = serveLocal(app, config, { appDir: copy, port: 0 });
  watcher = createWatcher(app, {
    target: localTarget(app, server.origin, server.token),
    agent,
    specAgent,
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

async function call<T>(path: string, body?: object) {
  const res = await fetch(server.origin + '/api/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'X-User': 'sam', 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  expect(res.status).toBe(200);
  return (await res.json()) as T;
}
type Chat = {
  messages: {
    bubbles: string[];
    change?: { status?: string; spec?: string | null };
  }[];
  change: { id: string; state: string } | null;
};
const chat = () => call<Chat>('chat');
/** The page spec the card drew while the builder wrote it. */
const cardSpecs: string[] = [];
async function card() {
  const change = (await chat()).messages.findLast((m) => m.change)?.change;
  if (change?.status && change.status !== activity.at(-1))
    activity.push(change.status);
  if (change?.spec) cardSpecs.push(change.spec);
}
/** Sam's layer module in the preview the last round built (the local stage builds previews into .texo/preview). */
const previewJs = () => '.texo/preview/u/sam.js';
async function ask(text: string) {
  steps = [{ say: ['On it.'], change: { title: 'Change', instruction: text } }];
  await call('chat', { text });
  expect(await watcher.poll()).toBe(true);
  expect(await watcher.poll()).toBe(true);
}
async function discard() {
  steps = [{ say: ['Discarded.'], decide: 'discard' }];
  await call('chat', { text: 'Discard it' });
  await watcher.poll();
}

test('a spec the gate accepts is the preview: a slot spec in the layer, no code builder, no TSX checks', async () => {
  specAnswers = ['```\n' + chart + '\n```'];
  await ask('Add a chart of overpaid per truck below the chart on Overview');
  expect(codeCalls).toBe(0);
  // The spec input is small and names the slot and its param.
  expect(specInputs[0]).toContain('Overview (/overview, "Overview"): slots');
  expect(specInputs[0]).toContain(
    '"after-chart" (after "Needs attention", before "Suppliers") with $range',
  );
  expect(specInputs[0]!.length).toBeLessThan(20000);
  const after = await chat();
  expect(after.change?.state).toBe('preview');
  expect(after.messages.at(-1)!.bubbles[0]).toContain(
    'Added "Overpaid per truck" to the Overview page.',
  );
  expect(activity).toContain('Writing the page spec (1 line)');
  expect(activity).not.toContain('Checking types');
  // The card drew the program as it arrived (the first line of it, without the fence), and none once ready.
  expect(cardSpecs[0]).toBe(chart.split('\n')[0]);
  expect(after.messages.findLast((m) => m.change)?.change?.spec).toBeNull();
  // The preview build embeds Sam's slot spec; the checkout is back as it was.
  expect(readFileSync(previewJs(), 'utf8')).toContain('Overpaid per truck');
  expect(existsSync('users/sam/Overview.after-chart.spec')).toBe(false);
  await discard();
}, 90_000);

test('NEEDS_CODE and a refused spec fall back to the code builder; the refused spec never ships', async () => {
  for (const answer of [
    'NEEDS_CODE',
    chart.replace('Totals("invoices"', 'Totals("drivers"'),
  ]) {
    codeCalls = 0;
    specAnswers = [answer];
    await ask('Retitle my Trucks page');
    expect(codeCalls).toBe(1);
    expect((await chat()).change?.state).toBe('preview');
    expect(readFileSync(previewJs(), 'utf8')).not.toContain(
      'Overpaid per truck',
    );
    await discard();
  }
}, 180_000);
