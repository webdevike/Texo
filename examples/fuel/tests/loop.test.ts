// Ask AI's change loop with uncommitted changes in the app, on the local stage (like local.test.ts): it starts and
// answers turns anyway; a change waits with the reason in the Ask AI panel, and the first poll after the checkout is
// clean again takes it, with no restart.
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import type { AssistantMessage, LoopStatus } from '@texo/platform/assistant';
import { buildLayers } from '@texo/platform/build';
import {
  localTarget,
  serveLocal,
  type LocalServer,
} from '@texo/platform/local';
import { createWatcher, type Agent } from '@texo/platform/watch';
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

let server: LocalServer;
beforeAll(async () => {
  process.chdir(copy);
  await buildLayers(app, { versions: false });
  server = serveLocal(app, config, { appDir: copy, port: 0 });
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
  turn: unknown;
  loop: LoopStatus | null;
};
const base = readFileSync(appDir + 'base/Trucks.tsx', 'utf8');
const agent: Agent = () => [
  {
    path: 'users/sam/Trucks.tsx',
    source: base.replace('title="Trucks"', 'title="Trucks (paused)"'),
  },
];

test('uncommitted changes pause only change work: turns are answered, a change waits and starts once the tree is clean', async () => {
  writeFileSync(copy + 'base/notes.md', 'Work in progress\n');
  const watcher = createWatcher(app, {
    target: localTarget(app, server.origin, server.token),
    agent,
    turnModel: () => ({ say: ['Hi Sam.'] }),
    data: config,
    render: async () => null,
  });
  await watcher.start();

  await call('chat', { text: 'Hello' });
  expect(await watcher.poll()).toBe(true);
  let chat = await call<Chat>('chat');
  expect(chat.turn).toBeNull();
  expect(chat.messages.at(-1)!.bubbles).toEqual(['Hi Sam.']);
  expect(chat.loop).toBeNull();

  const { id } = await call<{ id: string }>('new', {
    prompt: 'Retitle my Trucks page',
  });
  expect(await watcher.poll()).toBe(false);
  expect((await call<{ state: string }>(id)).state).toBe('queued');
  chat = await call<Chat>('chat');
  expect(chat.loop).toEqual({
    state: 'paused',
    reason:
      'Ask AI is paused: the app has uncommitted changes. Commit or discard them and your change starts.',
  });

  rmSync(copy + 'base/notes.md');
  expect(await watcher.poll()).toBe(true);
  expect((await call<{ state: string }>(id)).state).toBe('preview');
  expect((await call<Chat>('chat')).loop).toBeNull();
  // The first version per layer was registered from the clean checkout, before the change.
  const versions = await call<{ prompt: string }[]>('versions?layer=sam');
  expect(versions.map((v) => v.prompt)).toEqual([
    'Initial version',
    'Initial version',
  ]);
}, 180_000);
