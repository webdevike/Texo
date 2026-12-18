// texo platform commands, run with cwd = an app directory (one holding texo.app.ts):
//   gen                        config/tables.yaml -> migrations/, config/tables.gen.ts, api.gen.ts, worker.gen.ts
//   build                      shell + one layer module per user into dist/ (the layer guard is active)
//   watch                      the change loop against production (Mini only)
//   deploy --stage preview|prod
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { TexoAppConfig } from './app';
import { buildLayers } from './build';
import { deployStage } from './deploy';
import { generate } from './gen';
import { startWatcher } from './watch';

const [command, ...args] = process.argv.slice(2);
if (!existsSync('texo.app.ts'))
  throw Error(
    'Run texo from an app directory (no texo.app.ts in ' + process.cwd() + ')',
  );
// The app's config, located by cwd at run time.
const app = (await import(resolve('texo.app.ts'))).default as TexoAppConfig;

if (command === 'gen') {
  const { tables, seeded } = await generate(app);
  console.log('tables', tables.join(', '), '| seed rows', seeded);
} else if (command === 'build') {
  console.log('build', await buildLayers(app));
} else if (command === 'watch') {
  await startWatcher(app);
} else if (command === 'deploy') {
  const stage = args[args.indexOf('--stage') + 1];
  if (stage !== 'preview' && stage !== 'prod')
    throw Error('Usage: texo deploy --stage preview|prod');
  deployStage(stage);
} else {
  console.error(
    'Usage: texo gen | build | watch | deploy --stage preview|prod',
  );
  process.exit(1);
}
