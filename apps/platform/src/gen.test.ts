// texo gen's migrations: an applied migration is never rewritten; a schema change is a new additive migration, so a
// database keeps its rows (the platform's change history included) across it.
import { afterAll, expect, test } from 'bun:test';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { TexoAppConfig } from './app';
import { generate } from './gen';
import { memoryD1 } from './testing';

const app: TexoAppConfig = {
  name: 'ledger',
  title: 'Ledger',
  description: '',
  apiModule: '@ledger/api',
  users: {
    owner: {
      name: 'Owner',
      title: 'owner',
      role: 'admin',
      scope: {},
      scopeLabel: 'everything',
    },
  },
};
const tables = (accounts: string, extra = '') => `
constants:
  fee: 2
page_limit: 100
rate_limit_per_minute: 240
roles:
  admin: [read, write, delete]
tables:
  accounts:
    fields:
${accounts}
    computed:
      due: balance + {fee}
${extra}`;
const v1 = `      name: { type: text, required: true }
      balance: { type: number, required: true }`;
// A column, a date field (indexed) and a new table.
const v2 = tables(
  v1 +
    `
      region: { type: text, required: true }
      opened: { type: date }`,
  `  offices:
    fields:
      city: { type: text }`,
);

const cwd = process.cwd();
const dir = mkdtempSync(join(tmpdir(), 'texo-gen-'));
mkdirSync(join(dir, 'config'));
process.chdir(dir);
afterAll(() => {
  process.chdir(cwd);
  rmSync(dir, { recursive: true, force: true });
});
const yaml = (text: string) => writeFileSync('config/tables.yaml', text);
const migrations = () => readdirSync('migrations').sort();
const read = (name: string) => readFileSync('migrations/' + name, 'utf8');

test('a new column is a new migration; the database keeps platform history and app rows', async () => {
  yaml(tables(v1));
  expect((await generate(app)).migration).toBe('0002_tables.sql');
  const first = {
    platform: read('0001_platform.sql'),
    tables: read('0002_tables.sql'),
  };
  const file = join(dir, 'local.sqlite');
  const db = memoryD1(dir, file);
  await db.batch([
    db.prepare(
      "INSERT INTO changes(id,prompt,state,who,user) VALUES('c1','Add a column','live','Sam','sam')",
    ),
    db.prepare(
      "INSERT INTO versions(id,layer,commit_sha,build,at,prompt,who) VALUES('c1','sam','abc','b1','2026-12-18','Add a column','Sam')",
    ),
    db.prepare("INSERT INTO accounts(name,balance) VALUES('Ada',10)"),
  ]);

  // Unchanged schema: no migration.
  expect((await generate(app)).migration).toBeNull();
  yaml(v2);
  // The platform's own migrations follow the app's first migration, once.
  expect((await generate(app)).migration).toBe('0007_tables.sql');
  expect(migrations()).toEqual([
    '0001_platform.sql',
    '0002_tables.sql',
    '0003_assistant.sql',
    '0004_activity.sql',
    '0005_spec.sql',
    '0006_parts.sql',
    '0007_tables.sql',
  ]);
  expect(read('0001_platform.sql')).toBe(first.platform);
  expect(read('0002_tables.sql')).toBe(first.tables);

  const after = memoryD1(dir, file); // what `texo dev` does on its next start
  expect(
    await after.prepare('SELECT id, state FROM changes').all(),
  ).toMatchObject({ results: [{ id: 'c1', state: 'live' }] });
  expect(
    await after.prepare('SELECT id, build FROM versions').all(),
  ).toMatchObject({ results: [{ id: 'c1', build: 'b1' }] });
  await after
    .prepare(
      "INSERT INTO accounts(name,balance,region,opened) VALUES('Bo',5,'North','2026-12-01')",
    )
    .run();
  expect(
    await after
      .prepare(
        'SELECT name, region, opened, due FROM accounts_view ORDER BY id',
      )
      .all(),
  ).toMatchObject({
    results: [
      { name: 'Ada', region: null, opened: null, due: 12 },
      { name: 'Bo', region: 'North', opened: '2026-12-01', due: 7 },
    ],
  });
  await after.prepare("INSERT INTO offices(city) VALUES('Austin')").run();

  // A fresh database replays every migration to the same schema.
  const fresh = memoryD1(dir);
  await fresh
    .prepare("INSERT INTO accounts(name,balance,region) VALUES('Cy',1,'East')")
    .run();
  expect(
    await fresh.prepare('SELECT region, due FROM accounts_view').all(),
  ).toMatchObject({ results: [{ region: 'East', due: 3 }] });
});

test('a changed computed field or constant rebuilds the view only', async () => {
  yaml(v2.replace('fee: 2', 'fee: 3'));
  expect((await generate(app)).migration).toBe('0008_tables.sql');
  expect(read('0008_tables.sql')).toMatch(
    /^-- Generated[^\n]*\nDROP VIEW accounts_view;\nCREATE VIEW accounts_view AS SELECT accounts\.\*,\n {2}balance \+ 3 AS due\nFROM accounts;\n$/,
  );
  const db = memoryD1(dir, join(dir, 'local.sqlite'));
  expect(
    await db.prepare("SELECT due FROM accounts_view WHERE name='Ada'").all(),
  ).toMatchObject({ results: [{ due: 13 }] });
});

test('a change that would lose or rewrite rows is refused and writes nothing', async () => {
  const before = migrations();
  const migrated = readFileSync('config/tables.migrated.json', 'utf8');
  yaml(tables(`      name: { type: text, required: true }`)); // balance removed
  await expect(generate(app)).rejects.toThrow(
    'additive migrations only (accounts.balance removed',
  );
  yaml(
    tables(
      `      name: { type: text }\n      balance: { type: number, required: true }`,
    ),
  );
  await expect(generate(app)).rejects.toThrow('accounts.name changed');
  expect(migrations()).toEqual(before);
  expect(readFileSync('config/tables.migrated.json', 'utf8')).toBe(migrated);
});

test('pii marks carry into the config and row types, without a migration', async () => {
  const before = migrations();
  yaml(
    v2
      .replace('fee: 2', 'fee: 3')
      .replace(
        'balance: { type: number, required: true }',
        'balance: { type: number, required: true, pii: true }',
      )
      .replace('  offices:\n', '  offices:\n    pii: true\n'),
  );
  expect((await generate(app)).migration).toBeNull();
  expect(migrations()).toEqual(before);
  // The file gen just wrote, in this test's temp dir.
  const { config } = await import(join(dir, 'config/tables.gen.ts'));
  expect(config.tables.accounts.fields.balance.pii).toBe(true);
  expect(config.tables.offices.pii).toBe(true);
  const api = readFileSync('api.gen.ts', 'utf8');
  const doc =
    "/** pii: hidden from Ask AI's model unless dataToModel is 'full' */";
  expect(api).toContain(`${doc} balance: number`);
  // A computed field over a personal one is personal too; a whole table's fields are.
  expect(api).toContain(`${doc} due: number`);
  expect(api).toContain(`${doc} city: string | null`);
  expect(api).toContain(', name: string,');
});

test('a pii mark on a reference is refused', async () => {
  yaml(
    v2.replace(
      '      city: { type: text }',
      '      city: { type: text }\n      account_id: { type: ref, table: accounts, pii: true }',
    ),
  );
  await expect(generate(app)).rejects.toThrow(
    'offices.account_id: a ref holds an id, not personal data',
  );
});

test('an app table cannot take a platform table name', async () => {
  yaml(tables(v1, `  changes:\n    fields:\n      note: { type: text }`));
  await expect(generate(app)).rejects.toThrow("the platform's own table");
});
