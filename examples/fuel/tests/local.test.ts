// The local stage end to end, all on 127.0.0.1: `texo dev`'s server (the app's Worker, file database) and the change
// loop with the local target. An Ask AI change by a stand-in agent goes request -> agent -> build -> preview (a kept
// build on the same origin) -> publish (dist/ rebuilt, a formatted Conventional Commit); the shell shows the Local
// badge and the app's own suggestions; `texo load` puts rows from a gitignored data directory into the same database,
// and ⌘K finds them through the server search.
// Everything runs in a throwaway Git checkout of the app inside this folder (so its imports resolve).
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { buildLayers } from '@texo/platform/build';
import {
  localTarget,
  runLoad,
  serveLocal,
  type LocalServer,
} from '@texo/platform/local';
import { commitLayer, createWatcher, type Agent } from '@texo/platform/watch';
import app from '../texo.app';
import { config } from '../config/tables.gen';

// Git hooks (the pre-push hook runs these tests) export GIT_DIR and friends, which would point every git call here,
// the watcher's included, at the repository running the hook instead of the throwaway checkout.
for (const key of Object.keys(process.env))
  if (key.startsWith('GIT_')) delete process.env[key];

const appDir = new URL('..', import.meta.url).pathname;
const copy = mkdtempSync(appDir + '.test-') + '/';
for (const path of [
  'texo.app.ts',
  'api.gen.ts',
  'load.ts',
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
git('config', 'core.hooksPath', '.git/hooks'); // only this checkout's hooks, never a global path
git('add', '-A');
git('commit', '-q', '-m', 'chore: the app');

let server: LocalServer;
beforeAll(async () => {
  process.chdir(copy); // the watcher and the build work relative to the app
  await buildLayers(app, { versions: false }); // what `texo dev` does before it serves
  server = serveLocal(app, config, { appDir: copy, port: 0 });
}, 120_000);
afterAll(() => {
  server.stop();
  process.chdir(appDir);
  rmSync(copy, { recursive: true, force: true });
});

const marker = 'Trucks (local e2e)';
const base = readFileSync(appDir + 'base/Trucks.tsx', 'utf8');
/** Sam's Trucks page with a new title, returned unformatted (double quotes, no semicolon) as a model might. */
const agent: Agent = (input, paths) => {
  expect(input).toContain('Requested: "Retitle my Trucks page"');
  expect(paths.dir).toBe('users/sam');
  return [
    {
      path: 'users/sam/Trucks.tsx',
      source: base
        .replace("} from '@texo/ui';", '} from "@texo/ui"')
        .replace('title="Trucks"', `title={"${marker}"}`),
    },
  ];
};

async function call<T>(path: string, user: string, body?: object) {
  const res = await fetch(server.origin + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'X-User': user, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  expect(res.status).toBe(200);
  return (await res.json()) as T;
}
const asset = (path: string) =>
  fetch(server.origin + path).then((r) => (r.ok ? r.text() : ''));
type Job = { id: string; state: string; url: string | null };

test('an Ask AI change on the local stage: request, agent, preview build, publish, commit', async () => {
  expect(server.origin).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
  expect(await call('/api/stage', 'sam')).toEqual({
    stage: 'local',
    label: 'Local',
  });
  const watcher = createWatcher(app, {
    target: localTarget(app, server.origin, server.token),
    agent,
  });
  await watcher.start();
  const published = await asset('/u/sam.js');
  expect(published).not.toContain(marker);

  const { id } = await call<{ id: string }>('/api/new', 'sam', {
    prompt: 'Retitle my Trucks page',
  });
  await watcher.poll(); // claim, agent, format, build into builds/<id>, ready
  const preview = await call<Job>('/api/' + id, 'sam');
  expect(preview.state).toBe('preview');
  expect(preview.url).toMatch(/^\/v\/[0-9a-f]{12}$/);
  // The New build is served beside the published app; production is unchanged until Publish.
  expect(await asset(`${preview.url}/u/sam.js`)).toContain(marker);
  expect(await asset('/u/sam.js')).toBe(published);
  expect(existsSync(copy + 'users/sam/Trucks.tsx')).toBe(false);
  // The exact agent input is kept next to the draft.
  const input = readFileSync(
    copy + git('rev-parse', '--git-path', `texo-${id}.input.txt`).trim(),
    'utf8',
  );
  expect(input).toContain('Signed-in user: {"id":"sam"');

  await call('/api/' + id, 'sam', { action: 'approve' });
  await watcher.poll(); // publish: build dist/, commit, done
  expect((await call<Job>('/api/' + id, 'sam')).state).toBe('live');
  expect(await asset('/u/sam.js')).toContain(marker);
  expect(await asset('/u/dana.js')).not.toContain(marker);

  expect(git('log', '-1', '--format=%s')).toBe(`feat(sam): publish ${id}\n`);
  expect(git('log', '-1', '--format=%b')).toContain(
    'Request: Retitle my Trucks page',
  );
  const committed = git('show', 'HEAD:users/sam/Trucks.tsx');
  expect(committed).toContain("} from '@texo/ui';"); // Prettier ran before the build
  expect(committed).toContain(`title={'${marker}'}`);
  expect(git('status', '--porcelain')).toBe('');
  const versions = await call<{ prompt: string }[]>(
    '/api/versions?layer=sam',
    'sam',
  );
  expect(versions.map((v) => v.prompt)).toContain('Retitle my Trucks page');
}, 180_000);

test("the local shell: the Local badge and the app's own Ask AI suggestions", async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => localStorage.setItem('user', 'sam'));
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(server.origin + '/trucks');
    await page.getByText('Local', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Ask AI', exact: true }).click();
    await page.getByText(app.suggestions[0]!).waitFor();
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
}, 60_000);

test('texo load: rows from a gitignored data directory go into the local database, outside migrations', async () => {
  mkdirSync(copy + 'data');
  writeFileSync(
    copy + 'data/trucks.json',
    JSON.stringify([
      {
        id: 900,
        name: 'Loaded truck',
        fleet: 'North',
        fuel_type: 'diesel',
        tank_gal: 120,
        dispatcher: 'Sam',
      },
    ]),
  );
  expect(await runLoad(copy, 'data')).toEqual({ trucks: 1 });
  // The running server reads the same file database.
  expect(await call('/api/t/trucks/900', 'dana')).toMatchObject({
    name: 'Loaded truck',
  });
  expect(git('status', '--porcelain')).toBe('');
  // A data directory Git would track is refused.
  mkdirSync(copy + 'exports');
  await expect(runLoad(copy, 'exports')).rejects.toThrow('not gitignored');
  rmSync(copy + 'exports', { recursive: true });
});

test('a texo.dev.ts database outside the checkout is the one the server and texo load share', async () => {
  const outside = mkdtempSync(join(tmpdir(), 'texo-db-'));
  const database = join(outside, 'private', 'app.sqlite');
  const other = serveLocal(app, config, { appDir: copy, port: 0, database });
  try {
    expect(await runLoad(copy, 'data', database)).toEqual({ trucks: 1 });
    const res = await fetch(other.origin + '/api/t/trucks/900', {
      headers: { 'X-User': 'dana' },
    });
    expect(await res.json()).toMatchObject({ name: 'Loaded truck' });
    expect(existsSync(database)).toBe(true);
    expect(git('status', '--porcelain')).toBe('');
  } finally {
    other.stop();
    rmSync(outside, { recursive: true, force: true });
  }
});

type Found = Record<string, { rows: { name: string }[]; total: number }>;
test('⌘K finds records through the server search, in the viewer scope', async () => {
  expect(
    (await call<Found>('/api/search?q=loaded', 'sam')).trucks!.rows.map(
      (t) => t.name,
    ),
  ).toEqual(['Loaded truck']);
  // A truck Sam does not dispatch is not found for him by its exact name.
  const { rows } = await call<{ rows: { name: string; dispatcher: string }[] }>(
    '/api/t/trucks?limit=100',
    'dana',
  );
  const other = rows.find((t) => t.dispatcher !== 'Sam')!;
  const forSam = await call<Found>(
    '/api/search?' + new URLSearchParams({ q: other.name, kinds: 'trucks' }),
    'sam',
  );
  expect(forSam.trucks!.rows.map((t) => t.name)).not.toContain(other.name);
  // More trucks match "T-" than the palette shows: its "See all" row opens Trucks filtered by the query.
  const { total } = (await call<Found>('/api/search?q=T-&kinds=trucks', 'dana'))
    .trucks!;
  expect(total).toBeGreaterThan(5);

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => localStorage.setItem('user', 'sam'));
    await page.goto(server.origin + '/overview');
    await page.getByText('Local', { exact: true }).waitFor();
    await page.keyboard.press('ControlOrMeta+k');
    await page
      .getByPlaceholder('Search pages, records and actions')
      .fill('loaded');
    await page.getByText('Loaded truck').waitFor();
    // The second line tells the truck apart: its id, then the search entry's description.
    await page
      .getByText('#900 · North · diesel · dispatcher Sam', { exact: true })
      .waitFor();

    const dana = await browser.newPage();
    await dana.addInitScript(() => localStorage.setItem('user', 'dana'));
    await dana.goto(server.origin + '/overview');
    await dana.getByText('Local', { exact: true }).waitFor();
    await dana.keyboard.press('ControlOrMeta+k');
    await dana.getByPlaceholder('Search pages, records and actions').fill('T-');
    await dana.getByText(`See all ${total} trucks matching 'T-'`).click();
    await dana.waitForURL(server.origin + '/trucks?q=T-');
    await dana
      .getByText(`${total} trucks matching 'T-': all trucks in your fleets`)
      .waitFor();
  } finally {
    await browser.close();
  }
}, 60_000);

test('a publish commit a hook refuses leaves nothing staged', () => {
  const hook = copy + '.git/hooks/commit-msg';
  writeFileSync(hook, '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  const notes = copy + 'users/sam/CONTEXT.md';
  const before = readFileSync(notes, 'utf8');
  writeFileSync(notes, before + '\nRefused.\n');
  try {
    expect(() =>
      commitLayer('users/sam', 'feat(sam): publish x', 'Request: x'),
    ).toThrow();
    expect(git('diff', '--cached', '--name-only')).toBe('');
  } finally {
    writeFileSync(notes, before);
    rmSync(hook);
  }
});
