// A D1-compatible shim over bun:sqlite, enough for the table API and the Worker: tests run an app's generated API with
// no network, and `texo dev` (the local stage) keeps its database in a file with it.
import { Database } from 'bun:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { D1Database } from '@cloudflare/workers-types';

type Bind = string | number | null;
class Statement {
  constructor(
    private db: Database,
    private sql: string,
    private binds: Bind[] = [],
  ) {}
  bind(...binds: Bind[]) {
    return new Statement(this.db, this.sql, binds);
  }
  /** Like D1: rows for a statement with result columns, else it runs and reports `meta.changes`. */
  allSync() {
    const query = this.db.query(this.sql);
    if (query.columnNames.length)
      return { results: query.all(...this.binds), success: true, meta: {} };
    return {
      results: [],
      success: true,
      meta: { changes: query.run(...this.binds).changes },
    };
  }
  async all() {
    return this.allSync();
  }
  async first() {
    return this.db.query(this.sql).get(...this.binds) ?? null;
  }
  async run() {
    return {
      results: [],
      success: true,
      meta: { changes: this.db.query(this.sql).run(...this.binds).changes },
    };
  }
}

/**
 * A D1 over bun:sqlite with every migrations/*.sql of `appDir` applied in name order: in memory, or in the file at
 * `path`, where each migration runs once (recorded in `d1_migrations`, as wrangler does) and the rows persist.
 */
export function memoryD1(appDir: string, path = ':memory:'): D1Database {
  const db = new Database(path, { create: true });
  if (path !== ':memory:') db.exec('PRAGMA journal_mode = WAL');
  db.exec(
    'CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TEXT NOT NULL)',
  );
  const applied = new Set(
    db
      .query<{ name: string }, []>('SELECT name FROM d1_migrations')
      .all()
      .map((r) => r.name),
  );
  const dir = join(appDir, 'migrations');
  for (const file of readdirSync(dir)
    .filter((f) => f.endsWith('.sql') && !applied.has(f))
    .sort())
    db.transaction(() => {
      db.exec(readFileSync(join(dir, file), 'utf8'));
      db.query(
        'INSERT INTO d1_migrations (name, applied_at) VALUES (?, ?)',
      ).run(file, new Date().toISOString());
    })();
  const shim = {
    prepare: (sql: string) => new Statement(db, sql),
    // D1 runs a batch as one transaction.
    batch: async (statements: Statement[]) =>
      db.transaction(() => statements.map((s) => s.allSync()))(),
    exec: async (sql: string) => {
      db.exec(sql);
      return { count: 1, duration: 0 };
    },
  };
  // Only prepare/bind/all/first/run/batch/exec exist; the table API and the Worker use nothing else.
  return shim as unknown as D1Database;
}
