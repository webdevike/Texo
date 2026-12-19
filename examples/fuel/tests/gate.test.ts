// The quality gate on a draft round, on the local stage with stand-ins for both models and the real checks (the app's
// tsc, the layer build, headless Chromium): a round whose page does not type-check goes back to the builder with the
// errors and is ready once fixed, saying what was caught; a round whose page throws when it opens fails after the
// fixes, and the chat says which check failed. While it works, the change's card says what it does now.
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import type { AssistantMessage } from '@texo/platform/assistant';
import { buildLayers } from '@texo/platform/build';
import {
  localTarget,
  serveLocal,
  type LocalServer,
} from '@texo/platform/local';
import type { TurnModel, TurnStep } from '@texo/platform/turn';
import {
  createWatcher,
  maxFixes,
  type Agent,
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
// The app's own type check, one folder deeper.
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

const base = readFileSync(appDir + 'base/Trucks.tsx', 'utf8');
const page = (title: string, body = '') =>
  base
    .replace('title="Trucks"', `title="${title}"`)
    .replace(
      'export default function Trucks() {',
      'export default function Trucks() {\n' + body,
    );
/** Type-checks only when it is wrong: the build alone would ship it. */
const typeError = page(
  'Trucks (typed)',
  "  const capacity: number = 'a lot';\n  void capacity;",
);
/** Type-checks and builds, then throws while it renders. */
const throws = page(
  'Trucks (throws)',
  '  const none: string[] = [];\n  none[0]!.toUpperCase();',
);

/** The builder's answers, one per call, and what it was sent. */
let answers: string[] = [];
const agentInputs: string[] = [];
const agent: Agent = async (input, _paths, onPartial) => {
  agentInputs.push(input);
  const source = answers.shift();
  if (!source) throw Error('No scripted answer');
  // Two lines of the page written so far: the card says so.
  onPartial?.(
    JSON.stringify({
      files: [{ path: 'users/sam/Trucks.tsx', source: 'line 1\nline 2' }],
    }).slice(0, -3),
  );
  await Bun.sleep(300);
  await card();
  return {
    files: [{ path: 'users/sam/Trucks.tsx', source }],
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
/** Every activity line the change's card showed, in order. */
const activity: string[] = [];
beforeAll(async () => {
  process.chdir(copy);
  await buildLayers(app, { versions: false });
  server = serveLocal(app, config, { appDir: copy, port: 0 });
  const local = localTarget(app, server.origin, server.token);
  watcher = createWatcher(app, {
    // Reads the card each time the round moves on, as the page would.
    target: {
      ...local,
      deploy: async (stage) => {
        await card();
        return local.deploy(stage);
      },
    },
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
  messages: AssistantMessage[];
  change: { id: string; state: string } | null;
};
const chat = () => call<Chat>('chat');
async function card() {
  const status = (await chat()).messages.findLast((m) => m.change)?.change
    ?.status;
  if (status && status !== activity.at(-1)) activity.push(status);
}
/** Sam asks for a change; the watcher's turn queues it. */
async function askChange(text: string) {
  steps = [
    {
      say: ['On it.'],
      change: { title: 'Retitle Trucks', instruction: text },
    },
  ];
  await call('chat', { text });
  expect(await watcher.poll()).toBe(true);
}

test('a round that does not type-check goes back to the builder with the errors; the fixed round is ready', async () => {
  answers = [typeError, page('Trucks (fixed)')];
  await askChange('Retitle my Trucks page');
  expect(await watcher.poll()).toBe(true);
  expect(answers).toEqual([]);
  // The second call saw its own attempt and the type checker's words for it.
  expect(agentInputs).toHaveLength(2);
  expect(agentInputs[1]).toContain("const capacity: number = 'a lot'");
  expect(agentInputs[1]).toContain('did not pass the type check');
  expect(agentInputs[1]).toMatch(
    /users\/sam\/Trucks\.tsx\(\d+,\d+\): error TS2322: Type 'string' is not assignable to type 'number'/,
  );
  const after = await chat();
  expect(after.change?.state).toBe('preview');
  expect(after.messages.at(-1)!.bubbles).toEqual([
    'Retitled your Trucks page. I caught a type error on the way and fixed it. Flip **Current | New** below to compare.',
  ]);
  // The card said what the builder was doing: writing the page, the build, the fix.
  expect(activity).toEqual([
    'Writing the Trucks page (2 lines)',
    'Fixing a type error (try 2 of 3): Writing the Trucks page (2 lines)',
    'Building it',
  ]);
  steps = [{ say: ['Discarded.'], decide: 'discard' }];
  await call('chat', { text: 'Discard it' });
  await watcher.poll();
}, 90_000);

test('a page that throws when it opens fails after the fixes; the chat says which check failed', async () => {
  agentInputs.length = 0;
  answers = Array<string>(maxFixes + 1).fill(throws);
  await askChange('Retitle my Trucks page again');
  await expect(watcher.poll()).rejects.toThrow(
    'the Trucks page showed an error when it opened',
  );
  expect(agentInputs).toHaveLength(maxFixes + 1);
  expect(agentInputs[1]).toContain('render check in a browser');
  expect(agentInputs[1]).toContain('toUpperCase');
  const after = await chat();
  expect(after.change).toBeNull();
  const [said] = after.messages.at(-1)!.bubbles;
  expect(said).toStartWith(
    'I could not make that change: the Trucks page showed an error when it opened (',
  );
  // In plain words: the check, the page, what it showed.
  expect(said).toContain(
    "(TypeError: Cannot read properties of undefined (reading 'toUpperCase'))",
  );
  expect(said).toContain(`I tried to fix it ${maxFixes} times.`);
}, 120_000);
