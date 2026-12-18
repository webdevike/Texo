// Real rows for a stage's database (`pnpm load`, i.e. `texo load --stage local`), outside migrations: each
// `<table>.json` in the data directory (an array of rows, e.g. invoices exported from a fuel card account) replaces
// that table's rows with the same ids. The data directory is gitignored: customer data never goes in Git or in the
// seed migration (seed.ts is demo data only).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { TexoLoad } from '@texo/platform';
import { config } from './config/tables.gen';

type Row = Record<string, string | number | null>;

const load: TexoLoad = async (db, { dataDir }) => {
  const loaded: Record<string, number> = {};
  for (const [table, { fields }] of Object.entries(config.tables)) {
    const file = join(dataDir, table + '.json');
    if (!existsSync(file)) continue;
    const rows = JSON.parse(readFileSync(file, 'utf8')) as Row[];
    const columns = ['id', ...Object.keys(fields)];
    await db.batch(
      rows.map((row) =>
        db
          .prepare(
            `INSERT OR REPLACE INTO ${table} (${columns.join(',')}) VALUES (${columns.map(() => '?').join(',')})`,
          )
          .bind(...columns.map((c) => row[c] ?? null)),
      ),
    );
    loaded[table] = rows.length;
  }
  return loaded;
};
export default load;
