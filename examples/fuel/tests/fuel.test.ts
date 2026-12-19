// The fleet fuel app on the platform, no network: the generated API on bun:sqlite (migrations + seed), the shipped
// pages and themes through the guard, and the Promote rewrite step with a stand-in agent.
import { test, expect } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { lintSources } from '@texo/eslint-plugin';
import { createTableApi } from '@texo/platform/api';
import { createGuard } from '@texo/platform/guard';
import { memoryD1 } from '@texo/platform/testing';
import {
  changeFiles,
  promoteCandidate,
  type Agent,
} from '@texo/platform/watch';
import app from '../texo.app';
import { config } from '../config/tables.gen';

const appDir = new URL('..', import.meta.url).pathname;
const read = (path: string) => readFileSync(appDir + path, 'utf8');
const guard = createGuard(app, appDir);
const db = memoryD1(appDir);
const tableApi = createTableApi(app, config);
async function get<T>(user: string, path: string): Promise<T> {
  const res = await tableApi(
    new Request('https://app.test/api/t/' + path, {
      headers: { 'X-User': user },
    }),
    db,
    path.split('?')[0]!,
  );
  expect(res.status).toBe(200);
  return res.json() as Promise<T>;
}
const url = (path: string, query: string) => `${path}?${query}`;
type Page<T> = { rows: T[]; total: number };
type Truck = { id: number; dispatcher: string };
type Invoice = { id: number; truck_id: number };
type Sum = { key: number; count: number; savings: number };

// tableApi takes the path after /api/t/ and reads the query from the request URL.
const list = <T>(user: string, table: string, query = '') =>
  get<Page<T>>(user, url(table, query));

test('mine: the owner sees all 12 trucks, a dispatcher only the trucks he dispatches', async () => {
  const all = await list<Truck>('dana', 'trucks');
  expect(all.total).toBe(12);
  expect((await list<Truck>('dana', 'trucks', 'mine=1')).total).toBe(12);
  const samIds = all.rows
    .filter((t) => t.dispatcher === 'Sam')
    .map((t) => t.id);
  expect(samIds.length).toBeGreaterThan(0);
  const sam = await list<Truck>('sam', 'trucks', 'mine=1');
  expect(sam.total).toBe(samIds.length);
  expect(sam.rows.map((t) => t.id).sort()).toEqual(samIds.sort());
});

test('mine on invoices follows the truck scope, for lists and sums', async () => {
  const trucks = (await list<Truck>('dana', 'trucks')).rows;
  const samIds = new Set(
    trucks.filter((t) => t.dispatcher === 'Sam').map((t) => t.id),
  );
  const byTruck = await get<Sum[]>('dana', url('invoices/sum', 'by=truck_id'));
  const samInvoices = byTruck
    .filter((s) => samIds.has(s.key))
    .reduce((n, s) => n + s.count, 0);

  const mine = await list<Invoice>('sam', 'invoices', 'mine=1&limit=100');
  expect(mine.total).toBe(samInvoices);
  expect(mine.rows.every((i) => samIds.has(i.truck_id))).toBe(true);
  expect((await list<Invoice>('dana', 'invoices', 'mine=1')).total).toBe(
    byTruck.reduce((n, s) => n + s.count, 0),
  );

  const samSum = await get<Sum[]>(
    'sam',
    url('invoices/sum', 'by=truck_id&mine=1'),
  );
  expect(samSum.map((s) => s.key).sort()).toEqual([...samIds].sort());
  // Without mine a dispatcher still reads the shared data: scope is a view, not a permission.
  expect((await list<Invoice>('sam', 'invoices')).total).toBeGreaterThan(
    samInvoices,
  );
});

test('the shipped pages and themes pass the guard; every base page works for every viewer', () => {
  for (const layer of ['base', ...Object.keys(app.users)])
    for (const path of guard
      .layerFiles(layer)
      .filter((p) => !p.endsWith('.md'))) {
      let source: string;
      try {
        source = read(path);
      } catch {
        continue;
      }
      expect(guard.checkSource(path, source)).toBe(source);
    }
  for (const { file } of guard.pages('base'))
    expect(guard.checkViewerNeutral(read(`base/${file}.tsx`), 'dana')).toEqual(
      [],
    );
  for (const { file } of guard.pages('base'))
    expect(guard.checkViewerNeutral(read(`base/${file}.tsx`), 'sam')).toEqual(
      [],
    );
});

test("theme.json with a raw color is refused with the token's allowed values", () => {
  expect(() =>
    guard.checkSource(
      'users/dana/theme.json',
      '{"preset":"calm","primaryColor":"#ff00aa"}',
    ),
  ).toThrow(
    /users\/dana\/theme\.json: "primaryColor" is "#ff00aa"; allowed: "blue", .*"cyan"/,
  );
});

const promotedAtHead = read('tests/fixtures/promoted-invoices-head.tsx.txt');

test("Sam's promoted Invoices (as shipped before the fix) is refused as the team default", () => {
  const problems = guard.checkViewerNeutral(promotedAtHead, 'sam');
  expect(
    problems.some((p) =>
      p.includes(
        `useRows('trucks', …) filters "dispatcher" by the signed-in user`,
      ),
    ),
  ).toBe(true);
  expect(problems.some((p) => p.includes(`author's name "Sam"`))).toBe(true);
});

test('Promote copies a viewer-neutral page as written and sends any other page to the agent for a rewrite', async () => {
  const fixed = read('base/Invoices.tsx');
  const unused: Agent = () => {
    throw Error('agent called');
  };
  expect(
    await promoteCandidate(guard, 'sam', 'Invoices', fixed, unused),
  ).toEqual({
    files: { 'base/Invoices.tsx': fixed },
    rewritten: false,
    problems: [],
  });

  const inputs: string[] = [];
  const rewriter: Agent = (input) => {
    inputs.push(input);
    return [{ path: 'base/Invoices.tsx', source: fixed }];
  };
  const result = await promoteCandidate(
    guard,
    'sam',
    'Invoices',
    promotedAtHead,
    rewriter,
  );
  expect(result.rewritten).toBe(true);
  expect(result.files).toEqual({ 'base/Invoices.tsx': fixed });
  expect(inputs[0]).toContain('filters "dispatcher" by the signed-in user');
  expect(inputs[0]).toContain('mine: true');

  const stubborn: Agent = () => [
    { path: 'base/Invoices.tsx', source: promotedAtHead },
  ];
  await expect(
    promoteCandidate(guard, 'sam', 'Invoices', promotedAtHead, stubborn),
  ).rejects.toThrow('still filters on its author');
});

test("the Ask AI chat is a layer page: an ask for it returns the user's own Assistant.tsx, through the guard", async () => {
  process.chdir(appDir); // changeFiles reads the layer files relative to the app, like the watcher
  const compact = read('base/Assistant.tsx').replace(
    '<TexoSuggestion wrap',
    '<TexoSuggestion',
  );
  let input = '',
    pattern = '';
  const agent: Agent = (text, paths) => {
    input = text;
    pattern = paths.pattern;
    return [{ path: 'users/dana/Assistant.tsx', source: compact }];
  };
  expect(
    await changeFiles(app, guard, 'make my assistant compact', 'dana', agent),
  ).toEqual({ 'users/dana/Assistant.tsx': compact });
  expect(new RegExp(pattern).test('users/dana/Assistant.tsx')).toBe(true);
  // The platform's guide (with the chat contract) comes first for every app, then the app's own CONTEXT.md.
  expect(input).toStartWith('# Texo layer guide (every app)');
  expect(input).toContain("import type { AssistantProps } from '@fuel/api'");
  expect(input.indexOf('# Fleet fuel audit')).toBeGreaterThan(
    input.indexOf('## The Ask AI chat'),
  );
  expect(input).toContain(
    '--- base/Assistant.tsx (team default; to change it for this user write users/dana/Assistant.tsx)\n' +
      read('base/Assistant.tsx'),
  );

  const reactImport: Agent = () => [
    {
      path: 'users/dana/Assistant.tsx',
      source: "import { useState } from 'react'\n" + compact,
    },
  ];
  await expect(
    changeFiles(app, guard, 'remember the draft', 'dana', reactImport),
  ).rejects.toThrow('Layer guard: import "react" is not allowed');
  const otherLayer: Agent = () => [
    { path: 'users/sam/Assistant.tsx', source: compact },
  ];
  await expect(
    changeFiles(app, guard, 'change Sam too', 'dana', otherLayer),
  ).rejects.toThrow('Layer guard: refused diff outside users/dana/');
});

test('every page and chat page of every layer passes the Texo guardrails (Oxlint)', async () => {
  const pages = ['base', ...Object.keys(app.users)]
    .flatMap((layer) =>
      guard.layerFiles(layer).filter((p) => p.endsWith('.tsx')),
    )
    .filter((p) => existsSync(appDir + p));
  const results = await lintSources(
    pages.map((p) => ({ source: read(p), filename: p.replaceAll('/', '-') })),
    { api: [app.apiModule] },
  );
  expect(
    results.flatMap((r, i) =>
      r.messages.map((m) => `${pages[i]}:${m.line} ${m.ruleId} ${m.message}`),
    ),
  ).toEqual([]);
}, 60_000);
