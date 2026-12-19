import { test, expect } from 'bun:test';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { TexoAppConfig } from './app';
import { scan } from './build';
import { createGuard } from './guard';

const app: TexoAppConfig = {
  name: 'demo',
  title: 'Demo',
  description: 'Demo app.',
  workersSubdomain: 'example',
  secrets: '/dev/null/',
  apiModule: '@demo/api',
  users: {
    dana: {
      name: 'Dana',
      title: 'owner',
      role: 'admin',
      scope: {},
      scopeLabel: 'everything',
    },
    sam: {
      name: 'Sam',
      title: 'sales rep',
      role: 'editor',
      scope: { orders: { rep: 'Sam' } },
      scopeLabel: 'orders you handle',
    },
  },
};
// A layer tree on disk: base has Overview and Invoices; Sam's layer adds a Report page of his own.
const root = mkdtempSync(join(tmpdir(), 'texo-guard-'));
const files: Record<string, string> = {
  'base/pages.json': JSON.stringify([
    { path: '/overview', file: 'Overview', title: 'Overview' },
    { path: '/invoices', file: 'Invoices', title: 'Invoices' },
  ]),
  'base/Overview.tsx': '',
  'base/Invoices.tsx': '',
  'base/Assistant.tsx': '',
  'users/sam/pages.json': JSON.stringify([
    { path: '/report', file: 'Report', title: 'Report' },
  ]),
  'users/sam/Report.tsx': '',
  'users/sam/Invoices.tsx': '',
};
for (const [path, source] of Object.entries(files)) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), source);
}
const guard = createGuard(app, root);
const page = (body: string) =>
  `import { useMe, useRows, useSum } from '@demo/api'\nexport default function Invoices(){\n${body}\nreturn null\n}`;

test('a user may only touch their own layer', () => {
  expect(() =>
    guard.checkPaths(
      [
        'users/sam/Invoices.tsx',
        'users/sam/theme.json',
        'users/sam/pages.json',
      ],
      'sam',
    ),
  ).not.toThrow();
  for (const path of [
    'alchemy.run.ts',
    'worker.gen.ts',
    'config/tables.yaml',
    'base/Overview.tsx',
    'users/dana/Overview.tsx',
    'users/sam/../../worker.ts',
    'users/sam/helper.ts',
    'users/sam/Orders.tsx',
  ])
    expect(() =>
      guard.checkPaths(['users/sam/Overview.tsx', path], 'sam', {
        'users/sam/Overview.tsx': 'x',
        [path]: 'x',
      }),
    ).toThrow('Layer guard');
  expect(() =>
    guard.checkPaths(['base/Invoices.tsx', 'base/pages.json'], 'base'),
  ).not.toThrow();
  expect(() => guard.layerFiles('mallory')).toThrow('Unknown layer');
});

test('the guard allows exactly the pages pages.json names; a new page needs its entry', () => {
  expect(guard.layerFiles('sam')).toEqual([
    'users/sam/Overview.tsx',
    'users/sam/Invoices.tsx',
    'users/sam/Report.tsx',
    'users/sam/Assistant.tsx',
    'users/sam/Overview.spec',
    'users/sam/Invoices.spec',
    'users/sam/Report.spec',
    'users/sam/pages.json',
    'users/sam/theme.json',
    'users/sam/CONTEXT.md',
  ]);
  // Page specs: a slot spec is a layer file once written; a whole-page spec stands in for a page's .tsx.
  const slot = 'users/dana/Overview.top.spec';
  expect(() => guard.checkPaths([slot], 'dana', { [slot]: 'x' })).not.toThrow();
  expect(guard.layerFiles('dana', { [slot]: 'x' })).toContain(slot);
  expect(() =>
    guard.checkPaths(['users/dana/Overview.Top.spec'], 'dana', {
      'users/dana/Overview.Top.spec': 'x',
    }),
  ).toThrow('refused diff');
  const scores = {
    'users/dana/Scores.spec': 'x',
    'users/dana/pages.json': JSON.stringify([
      { path: '/scores', file: 'Scores', title: 'Scores' },
    ]),
  };
  expect(() =>
    guard.checkPaths(Object.keys(scores), 'dana', scores),
  ).not.toThrow();
  expect(new RegExp(guard.pathPattern('dana')).test(slot)).toBe(true);
  expect(() =>
    guard.checkPaths(['users/dana/Report.tsx'], 'dana', {
      'users/dana/Report.tsx': 'x',
    }),
  ).toThrow('refused diff outside users/dana/: users/dana/Report.tsx');
  // Dana adds a detail page: the file alone is refused, with its pages.json entry it is a page.
  const detail = 'users/dana/InvoiceDetail.tsx';
  expect(() => guard.checkPaths([detail], 'dana', { [detail]: 'x' })).toThrow(
    'refused diff',
  );
  const pending = {
    [detail]: 'x',
    'users/dana/pages.json': JSON.stringify([
      { path: '/invoices/:id', file: 'InvoiceDetail', title: 'Invoice' },
    ]),
  };
  expect(() =>
    guard.checkPaths(Object.keys(pending), 'dana', pending),
  ).not.toThrow();
  expect(guard.pages('dana', pending).at(-1)).toEqual({
    path: '/invoices/:id',
    file: 'InvoiceDetail',
    title: 'Invoice',
    nav: false,
  });
  // An entry without its file, or a file deleted with its entry.
  expect(() =>
    guard.pages('dana', {
      'users/dana/pages.json': pending['users/dana/pages.json']!,
    }),
  ).toThrow(
    'page "InvoiceDetail" has no InvoiceDetail.tsx or InvoiceDetail.spec in users/dana/ or base/',
  );
  const removed = {
    'users/sam/pages.json': '[]',
    'users/sam/Report.tsx': null,
  };
  expect(() =>
    guard.checkPaths(Object.keys(removed), 'sam', removed),
  ).not.toThrow();
  expect(() =>
    guard.checkPaths(['users/sam/Helper.tsx'], 'sam', {
      'users/sam/Helper.tsx': null,
    }),
  ).not.toThrow(); // deleting is fine
  expect(() =>
    guard.checkPaths(['users/sam/helper.ts'], 'sam', {
      'users/sam/helper.ts': null,
    }),
  ).toThrow('refused diff');
  expect(
    new RegExp(guard.pathPattern('sam')).test('users/sam/OrderDetail.tsx'),
  ).toBe(true);
  for (const bad of [
    'users/sam/../dana/X.tsx',
    'users/dana/X.tsx',
    'users/sam/x.tsx',
    'users/sam/X.ts',
    'users/sam/sub/X.tsx',
  ])
    expect(new RegExp(guard.pathPattern('sam')).test(bad)).toBe(false);
  expect(() =>
    guard.checkSource(
      'users/sam/pages.json',
      '[{"path":"/api","file":"A","title":"A"}]',
    ),
  ).toThrow('reserved by the platform');
});

test('a page on a route with parameters may only read in the viewer scope', () => {
  const scoped = page(
    [
      "const {data: row} = useRow('orders', id)",
      "const {data: invoices = []} = useRows('invoices', {mine: true, order_id: Number(id)})",
      "const q = {mine: true, from: '2026-12-01'}",
      "const {data: sums = []} = useSum('invoices', 'supplier', q)",
      "const label = (row?.total ?? 0).toLocaleString('en-US', {style: 'currency', currency: 'USD'}) + String(id).toString()",
    ].join('\n'),
  );
  expect(guard.checkScoped(scoped)).toEqual([]);
  for (const body of [
    "const {data} = useRows('orders')",
    "const {data} = useRows('orders', {id})",
    "const {data} = useSum('invoices', 'order_id', {mine: false})",
    "const q = {}\nconst {data} = useRows('orders', q)",
    "const {data} = useRows('orders', {...{mine: true}})",
  ])
    expect(guard.checkScoped(page(body))[0]).toContain('needs {mine: true}');
});

test('imports are allowlisted and active content is refused', () => {
  const ok =
    "import {BaseText} from '@texo/ui'\nimport {useDisclosure} from '@mantine/hooks'\nimport {useRows} from '@demo/api'\nexport default function Overview(){return <BaseText>{1}</BaseText>}";
  expect(guard.checkSource('users/dana/Overview.tsx', ok)).toBe(ok);
  for (const bad of [
    "import x from 'react'",
    "import '../../worker'",
    "import x from 'lodash'",
    "import x from '@other/api'",
    "const m=import('x')",
    '<div dangerouslySetInnerHTML={{__html:""}}/>',
    '<script src="x"/>',
  ])
    expect(() =>
      guard.checkSource('users/dana/Overview.tsx', ok + '\n' + bad),
    ).toThrow('Layer guard');
  const file = process.cwd() + '/users/dana/Overview.tsx';
  for (const js of [
    'window.fetch("/api")',
    'const f=fetch',
    'const c=({}).constructor',
    'const c=({})["constructor"]',
    'const {constructor:c}={}',
    'import {jsx} from "react/jsx-runtime";jsx("iframe",{})',
    'const u=import.meta.url',
  ])
    expect(() => scan(js, file)).toThrow('Layer guard');
  expect(() =>
    scan(
      'import {jsx} from "react/jsx-runtime";import {Text} from "@mantine/core";const rows={a:1};const k="a";jsx("div",{children:rows[k]})',
      file,
    ),
  ).not.toThrow();
});

test('banned names fail only where they reach a global or a dangerous property', () => {
  const file = process.cwd() + '/users/dana/Techs.tsx';
  const jsx = 'import {jsx} from "react/jsx-runtime";';
  for (const js of [
    'const ranked=[1,2,3,4];const top=ranked.slice(0,3);export const n=top.length',
    'const s={top:0,left:0};const t={"top":1}',
    'const row={location:"x"};const where=row.location;const {location:l}=row',
    jsx + 'const top=0;jsx("div",{style:{top}})',
    jsx +
      'function Tree({parent}){return jsx("div",{parent,children:parent.name})}',
    jsx +
      'jsx("span",{title:"top",children:["Top tech score: ","top","parent","location",`top`]})',
    'function f(fetch,window){return fetch(window.self)}',
    'import {Box as top} from "@texo/ui";export {top}',
    'const {self,opener,frames}={};let process=1,require=2;out:for(;;){break out}',
    'const parent=1;const document=2;const ok=parent+document',
    'class Top {top=1;static parent(){}}',
  ])
    expect(() => scan(js, file)).not.toThrow();
  for (const js of [
    'top.location="//x"',
    'const t=top',
    'window.x=1',
    'const g=globalThis',
    'const s={top}',
    'parent.postMessage(1,"*")',
    '({}).constructor.constructor("return 1")()',
    'const c=({}).constructor',
    'const c={}["constructor"]',
    'const p=x["__proto__"]',
    'const p=x[`__proto__`]',
    'const k="constructor";const c=x[k]',
    'const {constructor:c}=x',
    'const {constructor}=x',
    'const {["prototype"]:p}=x',
    'const o={__proto__:null}',
    'const f=fetch',
    'const top=1;const f=fetch',
    'function g(){const document=1}const d=document',
    '{const fetch=1}fetch("/x")',
    'const {f=fetch}={}',
    'el.innerHTML="<b>"',
    'const d=el.ownerDocument',
    'const w=d.defaultView',
    'const r=el.getRootNode()',
    'const v=e.view.fetch',
    'const {fetch:f}=e.view',
    'const d=e.view.document',
    'const s=e.view.localStorage',
    'Object.getPrototypeOf(x)',
    'class A{constructor(){}}',
    'typeof window',
    'top=1',
  ])
    expect(() => scan(js, file), js).toThrow('Layer guard');
});

test('imports come from the syntax tree: import, from and require in copy are words', () => {
  const copy = [
    "import {BaseText} from '@texo/ui'",
    "import type {Query} from '@demo/api'",
    "export {BaseBadge} from '@texo/ui'",
    "const statuses = [{label: 'Autopay or import', color: 'gray'}, {label: \"from\", color: 'blue'}]",
    "const note = `Paid from 'checking'; import \"x\" later, require('x') or import('x') are words, so is import.meta`",
    'export default function Overview(){return <BaseText title="import \'x\'">Pick a file to import from your bank, or require a review</BaseText>}',
  ].join('\n');
  expect(guard.checkSource('users/dana/Overview.tsx', copy)).toBe(copy);
  for (const [bad, message] of [
    ["export * from 'x'", 'import "x" is not allowed'],
    ["export {a} from 'lodash'", 'import "lodash" is not allowed'],
    ["type T = typeof import('x')", 'import "x" is not allowed'],
    ["const m = import('@texo/ui')", 'dynamic import'],
    ["const r = require('@texo/ui')", 'dynamic import'],
    ['const u = import.meta.url', 'dynamic import'],
    ["import fs = require('fs')", 'dynamic import'],
  ])
    expect(() =>
      guard.checkSource('users/dana/Overview.tsx', copy + '\n' + bad),
    ).toThrow(message);
});

test('theme files must be Texo tokens', () => {
  expect(
    guard.checkSource(
      'users/dana/theme.json',
      '{"preset":"calm","primaryColor":"grape","radius":"round"}',
    ),
  ).toContain('grape');
  expect(() =>
    guard.checkSource(
      'users/dana/theme.json',
      '{"preset":"calm","primaryColor":"#ff00aa"}',
    ),
  ).toThrow(/primaryColor.*allowed: .*"grape"/);
  expect(() =>
    guard.checkSource(
      'users/dana/theme.json',
      '{"preset":"default","overrides":{"colorScheme":"dark"}}',
    ),
  ).toThrow(/Unknown token "overrides"/);
  expect(() =>
    guard.checkSource('users/dana/theme.json', '{"preset":'),
  ).toThrow('not valid JSON');
});

test('queries on the signed-in user or a user name are not viewer-neutral', () => {
  const tainted = [
    "const me = useMe()\nconst {data} = useRows('orders', {rep: me.name})",
    "const {name} = useMe()\nconst {data} = useRows('orders', {rep: name})",
    "const me = useMe()\nconst who = me?.name ?? 'x'\nconst rep = who\nconst {data} = useRows('orders', {rep})",
    "const {data} = useSum('invoices', 'supplier', {rep: useMe().id})",
    "const {data} = useRows('orders', {rep: 'Dana'})",
    "const q = {rep: 'sam'}\nconst {data} = useRows('orders', q)",
  ];
  for (const body of tainted)
    expect(guard.checkViewerNeutral(page(body), 'dana').length).toBeGreaterThan(
      0,
    );
  const problems = guard.checkViewerNeutral(
    page(
      "const me = useMe()\nconst {data} = useRows('orders', {rep: me.name})",
    ),
    'dana',
  );
  expect(problems[0]).toContain('"rep"');
  expect(problems[0]).toContain('mine: true');
});

test("the author's name written into a page is not viewer-neutral; other names in copy are", () => {
  expect(
    guard.checkViewerNeutral(page("const label = 'Orders Sam handles'"), 'sam'),
  ).toHaveLength(1);
  expect(
    guard.checkViewerNeutral(
      `export default function P(){ return <p>Sam's orders</p> }`,
      'sam',
    ),
  ).toHaveLength(1);
  expect(
    guard.checkViewerNeutral(
      `export default function P(){ return <p>Sample: Dana's view</p> }`,
      'sam',
    ),
  ).toEqual([]);
});

test('a page scoped with {mine: true} and described with scopeLabel is viewer-neutral', () => {
  const neutral = page(
    [
      'const me = useMe()',
      "const {data: orders = []} = useRows('orders', {mine: true})",
      "const {data: invoices = []} = useRows('invoices', {mine: true, from: '2026-12-01', order_id: orders[0]?.id})",
      "const {data: bySupplier = []} = useSum('invoices', 'supplier', {mine: true})",
      "const {data: top = []} = useRows('invoices', {mine: true, sort: '-total', limit: 20, paid_from: '2026-09-01'})",
      "const {data: byRepStatus = []} = useSum('orders', ['rep', 'status'], {mine: true, sort: '-count', limit: 5})",
      'const label = `${orders.length} ${me.scopeLabel}, hello ${me.name}`',
    ].join('\n'),
  );
  expect(guard.checkViewerNeutral(neutral, 'sam')).toEqual([]);
});
