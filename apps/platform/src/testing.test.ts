import { afterAll, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { memoryD1 } from './testing';

const appDir = mkdtempSync(join(tmpdir(), 'texo-d1-'));
mkdirSync(join(appDir, 'migrations'));
await Bun.write(
  join(appDir, 'migrations/0001_platform.sql'),
  readFileSync(new URL('./platform.sql', import.meta.url), 'utf8'),
);
afterAll(() => rmSync(appDir, { recursive: true, force: true }));

test('batch reports meta.changes for writes, like D1 (the change API reads it)', async () => {
  const db = memoryD1(appDir);
  await db
    .prepare(
      "INSERT INTO changes(id,prompt,state,who,user) VALUES('a','x','queued','Sam','sam')",
    )
    .run();
  const update = (from: string) =>
    db
      .prepare("UPDATE changes SET state='editing' WHERE id='a' AND state=?")
      .bind(from);
  const [moved] = await db.batch([update('queued')]);
  expect(moved!.meta.changes).toBe(1);
  const [stale] = await db.batch([update('queued')]);
  expect(stale!.meta.changes).toBe(0);
  // A statement with result columns still answers rows.
  const [rows] = await db.batch([db.prepare('SELECT state FROM changes')]);
  expect(rows!.results).toEqual([{ state: 'editing' }]);
});

test('a batch is one transaction: a failing statement rolls back the others', async () => {
  const db = memoryD1(appDir);
  await expect(
    db.batch([
      db.prepare(
        "INSERT INTO changes(id,prompt,state,who,user) VALUES('b','x','queued','Sam','sam')",
      ),
      db.prepare('INSERT INTO nowhere VALUES (1)'),
    ]),
  ).rejects.toThrow();
  expect(await db.prepare('SELECT id FROM changes').all()).toMatchObject({
    results: [],
  });
});

test('with a path the database persists, and each migration runs once', async () => {
  const path = join(appDir, 'local.sqlite');
  const first = memoryD1(appDir, path);
  await first
    .prepare(
      "INSERT INTO changes(id,prompt,state,who,user) VALUES('c','x','queued','Sam','sam')",
    )
    .run();
  // Reopening applies no migration again (CREATE TABLE would fail) and keeps the row.
  const again = memoryD1(appDir, path);
  expect(await again.prepare('SELECT id FROM changes').all()).toMatchObject({
    results: [{ id: 'c' }],
  });
});
