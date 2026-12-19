// Pages with URLs on the fleet fuel app: scoped reads by id, an ask that adds a detail page, Promote of a new page,
// and the built app in Chromium (deep link, reload, links, back, not found). Layer files are written to a throwaway
// copy of the app inside this folder (so its imports resolve), never to the app itself.
import { afterAll, beforeAll, expect, test } from 'bun:test';
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { chromium } from 'playwright';
import { createTableApi } from '@texo/platform/api';
import { buildLayers } from '@texo/platform/build';
import { createGuard } from '@texo/platform/guard';
import { memoryD1 } from '@texo/platform/testing';
import {
  changeFiles,
  promoteCandidate,
  type Agent,
} from '@texo/platform/watch';
import { createWorker } from '@texo/platform/worker';
import app from '../texo.app';
import { config } from '../config/tables.gen';

const appDir = new URL('..', import.meta.url).pathname;
const copy = mkdtempSync(appDir + '.test-') + '/';
for (const path of [
  'texo.app.ts',
  'api.gen.ts',
  'config',
  'migrations',
  'base',
  'users',
])
  cpSync(appDir + path, copy + path, { recursive: true });
const guard = createGuard(app, copy);
const db = memoryD1(appDir);
const tableApi = createTableApi(app, config);
const write = (files: Record<string, string | null>) => {
  for (const [path, source] of Object.entries(files)) {
    if (source === null) rmSync(copy + path);
    else writeFileSync(copy + path, source);
  }
};
beforeAll(() => process.chdir(copy)); // the watcher and the build work relative to the app
afterAll(() => {
  process.chdir(appDir);
  rmSync(copy, { recursive: true, force: true });
});

type Page<T> = { rows: T[] };
type Truck = { id: number; name: string; dispatcher: string };
async function get(user: string, path: string) {
  return tableApi(
    new Request('https://app.test/api/t/' + path, {
      headers: { 'X-User': user },
    }),
    db,
    path.split('?')[0]!,
  );
}
const all: Page<Truck> = await (await get('dana', 'trucks')).json();
const samTruck = all.rows.find((t) => t.dispatcher === 'Sam')!,
  raeTruck = all.rows.find((t) => t.dispatcher === 'Rae')!;

const detail = `import { BaseStack, BaseText, BaseTitle } from '@texo/ui'
import { Link, useParams, useRow, useRows } from '@fuel/api'

export default function TruckLog() {
  const { id } = useParams<'/trucks/:id/log'>()
  const { data: truck, loading } = useRow('trucks', id)
  const { data: invoices = [] } = useRows('invoices', { mine: true, truck_id: Number(id) })
  if (loading) return <BaseText>Loading…</BaseText>
  if (!truck) return <BaseStack gap="xs"><BaseTitle order={2}>Truck not found</BaseTitle><Link to="/trucks">All trucks</Link></BaseStack>
  return <BaseStack gap="xs"><BaseTitle order={2}>Truck {truck.name}</BaseTitle><BaseText>{invoices.length} invoices</BaseText><Link to="/trucks">All trucks</Link></BaseStack>
}
`;
const list = `import { BaseStack, BaseTitle } from '@texo/ui'
import { Link, useRows } from '@fuel/api'

export default function Trucks() {
  const { data: trucks = [] } = useRows('trucks', { mine: true })
  return <BaseStack gap="xs"><BaseTitle order={2}>My trucks</BaseTitle>{trucks.map(t => <Link key={t.id} to="/trucks/:id/log" params={{ id: t.id }}>{t.name}</Link>)}</BaseStack>
}
`;
const manifest = (file = 'TruckLog') =>
  JSON.stringify([{ path: '/trucks/:id/log', file, title: 'Truck' }], null, 2);

test('a read by id stays in the viewer scope: an out-of-scope or unknown id answers 200 null', async () => {
  /** The row a read by id answers; every answer is a 200 (no console error for a scoped detail page). */
  async function row(user: string, path: string) {
    const res = await get(user, path);
    expect(res.status).toBe(200);
    return res.json();
  }
  expect(await row('sam', `trucks/${samTruck.id}`)).toMatchObject({
    id: samTruck.id,
  });
  expect(await row('sam', `trucks/${raeTruck.id}`)).toBeNull();
  expect(await row('dana', `trucks/${raeTruck.id}`)).toMatchObject({
    id: raeTruck.id,
  });
  for (const id of ['0', '9999', '1 OR 1=1', '-1'])
    expect(await row('dana', `trucks/${id}`)).toBeNull();
  // Invoices are scoped through their truck.
  const invoices: Page<{ id: number }> = await (
    await get('dana', `invoices?truck_id=${raeTruck.id}&limit=1`)
  ).json();
  expect(await row('sam', `invoices/${invoices.rows[0]!.id}`)).toBeNull();
});

test('an ask adds a detail page (file + pages.json entry); a renamed page loses its old file; unscoped or unlisted pages are refused', async () => {
  const asked: Agent = () => [
    { path: 'users/sam/pages.json', source: manifest() },
    { path: 'users/sam/TruckLog.tsx', source: detail },
    { path: 'users/sam/Trucks.tsx', source: list },
  ];
  const files = await changeFiles(
    app,
    guard,
    'add a detail page for each truck',
    'sam',
    asked,
  );
  expect(Object.keys(files).sort()).toEqual([
    'users/sam/TruckLog.tsx',
    'users/sam/Trucks.tsx',
    'users/sam/pages.json',
  ]);
  write(files);
  expect(guard.pages('sam').map((p) => p.path)).toEqual([
    '/overview',
    '/invoices',
    '/trucks',
    '/invoices/:id',
    '/trucks/:id',
    '/trucks/:id/log',
  ]);

  const renamed: Agent = () => [
    { path: 'users/sam/pages.json', source: manifest('TruckPage') },
    { path: 'users/sam/TruckPage.tsx', source: detail },
  ];
  expect(
    (await changeFiles(app, guard, 'rename the file', 'sam', renamed))[
      'users/sam/TruckLog.tsx'
    ],
  ).toBeNull();

  const unscoped: Agent = () => [
    {
      path: 'users/sam/TruckLog.tsx',
      source: detail.replace(
        '{ mine: true, truck_id: Number(id) }',
        '{ truck_id: Number(id) }',
      ),
    },
  ];
  await expect(
    changeFiles(app, guard, 'all invoices', 'sam', unscoped),
  ).rejects.toThrow("useRows('invoices', …) needs {mine: true}");
  const unlisted: Agent = () => [
    { path: 'users/sam/Helper.tsx', source: detail },
  ];
  await expect(
    changeFiles(app, guard, 'add a helper', 'sam', unlisted),
  ).rejects.toThrow('refused diff outside users/sam/: users/sam/Helper.tsx');
  const otherLayer: Agent = () => [
    { path: 'users/dana/TruckLog.tsx', source: detail },
  ];
  await expect(
    changeFiles(app, guard, 'for Dana too', 'sam', otherLayer),
  ).rejects.toThrow('refused diff outside users/sam/');
});

test('Team default promotes a new page: its file and its pages.json entry go to base/', async () => {
  const unused: Agent = () => {
    throw Error('agent called');
  };
  const { files, rewritten } = await promoteCandidate(
    guard,
    'sam',
    'TruckLog',
    detail,
    unused,
  );
  expect(rewritten).toBe(false);
  expect(files['base/TruckLog.tsx']).toBe(detail);
  const base = JSON.parse(files['base/pages.json']!);
  expect(base.at(-1)).toEqual({
    path: '/trucks/:id/log',
    file: 'TruckLog',
    title: 'Truck',
  });
  expect(base).toHaveLength(6);
  const before = readFileSync(copy + 'base/pages.json', 'utf8');
  write(files);
  try {
    expect(() => guard.checkPaths(Object.keys(files), 'base')).not.toThrow();
    expect(guard.pages('dana').map((p) => p.file)).toContain('TruckLog'); // every user gets it
    // Promoting it again changes only the page: base already has the entry.
    expect(
      Object.keys(
        (await promoteCandidate(guard, 'sam', 'TruckLog', detail, unused))
          .files,
      ),
    ).toEqual(['base/TruckLog.tsx']);
  } finally {
    write({ 'base/pages.json': before, 'base/TruckLog.tsx': null });
  }
  await expect(
    promoteCandidate(guard, 'sam', 'Nope', detail, unused),
  ).rejects.toThrow('Nope is not one of users/sam');
});

test('the built app: a deep link to a detail URL renders, also after a reload; links, back and not found', async () => {
  expect(existsSync(copy + 'users/sam/TruckLog.tsx')).toBe(true);
  await buildLayers(app);
  const worker = createWorker(app, config);
  const env = {
    DB: db,
    WATCHER: 'test',
    STAGE: 'prod',
    ASSETS: {
      async fetch(url: string) {
        const path = new URL(url).pathname;
        const file = Bun.file(
          copy + 'dist' + (path === '/' ? '/index.html' : path),
        );
        return (await file.exists())
          ? new Response(file)
          : new Response('Not found', { status: 404 });
      },
    },
  };
  const server = Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    fetch: (req) => worker.fetch(req, env as never),
  });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => localStorage.setItem('user', 'sam'));
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const origin = `http://127.0.0.1:${server.port}`;

    await page.goto(`${origin}/trucks/${samTruck.id}/log`);
    await page
      .getByRole('heading', { name: `Truck ${samTruck.name}` })
      .waitFor();
    // The sidebar marks the nav page the URL belongs to.
    const nav = page.getByRole('navigation', { name: 'Pages' });
    expect(
      await nav
        .getByRole('link', { name: 'Trucks' })
        .getAttribute('aria-current'),
    ).toBe('page');
    await page.reload();
    await page
      .getByRole('heading', { name: `Truck ${samTruck.name}` })
      .waitFor();

    await page.goto(`${origin}/trucks/${raeTruck.id}/log`);
    await page.getByRole('heading', { name: 'Truck not found' }).waitFor();

    await page.getByRole('link', { name: 'All trucks' }).click();
    await page.getByRole('heading', { name: 'My trucks' }).waitFor();
    expect(new URL(page.url()).pathname).toBe('/trucks');
    await page.getByRole('link', { name: samTruck.name }).click();
    await page.waitForURL(`${origin}/trucks/${samTruck.id}/log`);
    await page.goBack();
    await page.getByRole('heading', { name: 'My trucks' }).waitFor();

    await nav.getByRole('link', { name: 'Invoices' }).click();
    await page.waitForURL(`${origin}/invoices`);
    await page.goto(`${origin}/`);
    await page.waitForURL(`${origin}/overview`);
    await page.goto(`${origin}/no-such-page`);
    await page.getByText('Page not found').waitFor();
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
    server.stop(true);
  }
}, 180_000);
