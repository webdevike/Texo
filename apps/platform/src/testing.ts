// A D1-compatible shim over bun:sqlite, enough for the table API: run an app's generated API in tests, no network.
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
  async all() {
    return {
      results: this.db.query(this.sql).all(...this.binds),
      success: true,
      meta: {},
    };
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

/** An in-memory D1 loaded with every migrations/*.sql of `appDir`, in name order. */
export function memoryD1(appDir: string): D1Database {
  const db = new Database(':memory:');
  const dir = join(appDir, 'migrations');
  for (const file of readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort())
    db.exec(readFileSync(join(dir, file), 'utf8'));
  const shim = {
    prepare: (sql: string) => new Statement(db, sql),
    batch: (statements: Statement[]) =>
      Promise.all(statements.map((s) => s.all())),
  };
  // Only prepare/bind/all/first/run/batch exist; the table API uses nothing else.
  return shim as unknown as D1Database;
}
