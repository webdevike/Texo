#!/usr/bin/env bun
// texo platform commands, run with cwd = an app directory (one holding texo.app.ts); `texo <command>` (@texo/cli)
// runs this file with bun:
//   gen                          config/tables.yaml -> migrations/, config/tables.gen.ts, api.gen.ts, worker.gen.ts
//   build                        shell + one layer module per user into dist/ (the layer guard is active)
//   dev [--port 8787]            the local stage: the app on 127.0.0.1 with .texo/local.sqlite, and Ask AI's change
//                                loop on this machine (needs the app in a Git checkout)
//   load [--stage local] [--data data]   the app's load.ts puts real rows into the stage's database (gitignored dir)
//   watch                        the change loop against production on workers.dev
//   deploy --stage preview|prod
// An optional texo.dev.ts (`TexoDevConfig`) sets dev, load and watch's local database file and agent-input audit hook.
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { TexoAppConfig } from './app';
import { buildLayers } from './build';
import type { DataConfig } from './data';
import { deployStage } from './deploy';
import { generate } from './gen';
import {
  loadDevConfig,
  localTarget,
  postLoop,
  runLoad,
  serveLocal,
} from './local';
import { startWatcher } from './watch';

const [command, ...args] = process.argv.slice(2);
const option = (name: string) => {
  const i = args.indexOf('--' + name);
  return i >= 0 ? args[i + 1] : undefined;
};
if (!existsSync('texo.app.ts'))
  throw Error(
    'Run texo from an app directory (no texo.app.ts in ' + process.cwd() + ')',
  );
// The app's config, located by cwd at run time.
const app = (await import(resolve('texo.app.ts'))).default as TexoAppConfig;
const dev = await loadDevConfig(process.cwd());
const usage =
  'Usage: texo gen | build | dev [--port N] | load [--stage local] [--data <dir>] | watch | deploy --stage preview|prod';

if (command === 'gen') {
  const { tables, migration, seeded } = await generate(app);
  console.log(
    'tables',
    tables.join(', '),
    '| migration',
    migration ?? 'none (schema unchanged)',
    '| seed rows',
    seeded,
  );
} else if (command === 'build') {
  console.log('build', await buildLayers(app));
} else if (command === 'dev') {
  if (!existsSync('config/tables.gen.ts')) await generate(app);
  const port = Number(option('port') ?? 8787);
  console.log('build', await buildLayers(app, { versions: false }));
  // The app's generated data config, located by cwd at run time.
  const { config } = (await import(resolve('config/tables.gen.ts'))) as {
    config: DataConfig;
  };
  const server = serveLocal(app, config, { port, database: dev.database });
  console.log(`${app.title}: ${server.origin} (local stage)`);
  const tracked = Bun.spawnSync(['git', 'rev-parse', '--is-inside-work-tree'], {
    stderr: 'ignore',
  }).success;
  if (!tracked) {
    console.log(
      'Ask AI is off: its change loop commits each publish, so the app needs a Git checkout (git init && git add -A && git commit).',
    );
    await postLoop(server.origin, server.token, {
      state: 'stopped',
      reason:
        'Ask AI is off: the app is not in a Git checkout. Commit it to Git and restart texo dev.',
    });
  } else {
    // The change loop runs the agent and Git synchronously: in its own process, so the server keeps answering. When it
    // stops, the server fails its open turns (the Ask AI panel says why) and refuses new ones until it runs again.
    const restartAfter = 5000;
    let watcher: ChildProcess;
    const run = () => {
      watcher = spawn(
        process.execPath,
        [fileURLToPath(import.meta.url), 'watch', '--local', server.origin],
        {
          stdio: 'inherit',
          env: { ...process.env, TEXO_WATCHER_TOKEN: server.token },
        },
      );
      watcher.on('exit', (code) => {
        console.error(
          `Ask AI's change loop stopped (exit ${code}), restarting in ${restartAfter / 1000}s`,
        );
        postLoop(server.origin, server.token, {
          state: 'stopped',
          reason:
            'Ask AI is not running: its change loop stopped and restarts in a few seconds (the texo dev log says why). Ask again then.',
        }).catch((e: unknown) => console.error(e));
        setTimeout(run, restartAfter);
      });
    };
    run();
    const stop = () => {
      watcher.kill();
      process.exit(0);
    };
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
  }
} else if (command === 'load') {
  const stage = option('stage') ?? 'local';
  if (stage !== 'local')
    throw Error(
      'texo load runs against the local stage (--stage local); load a cloud stage from a local database with wrangler d1',
    );
  console.log(
    await runLoad(process.cwd(), option('data') ?? 'data', dev.database),
  );
} else if (command === 'watch') {
  const local = option('local');
  const token = process.env.TEXO_WATCHER_TOKEN;
  if (local && !token)
    throw Error('texo watch --local needs TEXO_WATCHER_TOKEN');
  await startWatcher(app, {
    onAgentInput: dev.onAgentInput,
    ...(local && token
      ? { target: localTarget(app, local, token), idle: 1000 }
      : {}),
  });
} else if (command === 'deploy') {
  const stage = option('stage');
  if (stage !== 'preview' && stage !== 'prod')
    throw Error('Usage: texo deploy --stage preview|prod');
  deployStage(stage);
} else {
  console.error(usage);
  process.exit(1);
}
