// Alchemy program for one app (cwd = the app, run through `texo deploy --stage preview|prod`): a Worker + D1 on the free
// Cloudflare plan. The D1 schema and seed are the app's migrations/ (texo gen); the Worker entry is its worker.gen.ts.
import alchemy from 'alchemy';
import { Worker, D1Database, Assets } from 'alchemy/cloudflare';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import type { TexoAppConfig } from './app';
import { buildLayers } from './build';
import { secret, wranglerBin } from './deploy';

// The app's config, located by cwd at run time.
const app = (await import(resolve('texo.app.ts'))).default as TexoAppConfig;
process.env.CLOUDFLARE_API_TOKEN = JSON.parse(
  execFileSync(wranglerBin(), ['auth', 'token', '--json'], {
    encoding: 'utf8',
  }),
).token;
process.env.ALCHEMY_CI_STATE_STORE_CHECK = 'false'; // persistent Mini checkout
const stack = await alchemy(app.name, { password: secret(app, 'password') });
if (!['prod', 'preview'].includes(stack.stage))
  throw Error('Specify --stage preview or prod');
const name = app.name + '-' + stack.stage;
console.log('Layer build', await buildLayers(app)); // refuses non-allowlisted imports before anything ships
const db = await D1Database('data', {
  name: name + '-data',
  migrationsDir: './migrations',
});
const worker = await Worker('app', {
  name,
  compatibilityFlags: ['nodejs_compat'],
  compatibilityDate: '2026-10-01',
  entrypoint: './worker.gen.ts',
  url: true,
  assets: { run_worker_first: true },
  bindings: {
    ASSETS: await Assets({ path: './dist' }),
    DB: db,
    STAGE: stack.stage,
    WATCHER: alchemy.secret(secret(app, 'watcher')),
  },
});
console.log(worker.url);
await stack.finalize();
