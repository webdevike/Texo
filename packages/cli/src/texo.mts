#!/usr/bin/env node
/**
 * texo init <dir> [--ui <npm spec>] [--name <package name>]   create a ready Texo app
 * texo init <dir> --platform [--ui <spec>] [--platform-spec <spec>] [--name <name>]
 *                                                            create a platform app (layers, Ask AI), local first
 * texo theme [file]                                          check a theme file (default src/theme.json)
 * texo gen | build | dev | load | watch | deploy ...         in a platform app (texo.app.ts): its @texo/platform CLI
 * texo dev [path]                                            (monorepo only) run the workspace
 */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { parseTokens } from '@texo/tokens';

import { initApp, DEFAULT_UI_SPEC } from './init.ts';
import { DEFAULT_PLATFORM_SPEC, initPlatformApp } from './init-platform.ts';

const [command, ...args] = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args.splice(i, 2)[1] : undefined;
};
const has = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && !!args.splice(i, 1).length;
};
const PLATFORM_COMMANDS = ['gen', 'build', 'dev', 'load', 'watch', 'deploy'];

/** Runs the app's own @texo/platform CLI (TypeScript, run by Bun) with cwd = the app; exits with its code. */
function runPlatform(argv: string[]) {
  let cli: string;
  try {
    cli = createRequire(join(process.cwd(), 'package.json')).resolve(
      '@texo/platform/cli',
    );
  } catch {
    console.error(
      `texo ${argv[0]}: @texo/platform is not installed in ${process.cwd()}. Add it to package.json ("@texo/platform": "${DEFAULT_PLATFORM_SPEC}") and run npm install.`,
    );
    process.exit(1);
  }
  spawn('bun', [cli, ...argv], { stdio: 'inherit' })
    .on('error', (error: NodeJS.ErrnoException) => {
      console.error(
        error.code === 'ENOENT'
          ? `texo ${argv[0]}: the platform runs on Bun, which is not on PATH. Install it: https://bun.sh`
          : `texo ${argv[0]}: ${error.message}`,
      );
      process.exit(1);
    })
    .on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
}

if (PLATFORM_COMMANDS.includes(command!) && existsSync('texo.app.ts')) {
  runPlatform([command!, ...args]);
} else if (command === 'init') {
  const platform = has('platform');
  const ui = flag('ui') ?? DEFAULT_UI_SPEC;
  const platformSpec = flag('platform-spec');
  const name = flag('name');
  const [dir] = args;
  if (!dir) {
    console.error(
      'usage: texo init <dir> [--ui <npm spec>] [--name <package name>]\n       texo init <dir> --platform [--ui <spec>] [--platform-spec <spec>] [--name <package name>]',
    );
    process.exit(2);
  }
  try {
    if (platform) {
      const files = initPlatformApp(dir, {
        ui,
        platform: platformSpec,
        name,
      });
      console.log(
        `Created platform app ${dir} (${files.length} files, @texo/ui ${ui}).\nNext (needs Bun): cd ${dir} && npm install && npx texo gen && npx texo load --stage local && npx texo dev`,
      );
    } else {
      const files = initApp(dir, { ui, name });
      console.log(
        `Created ${dir} (${files.length} files, @texo/ui ${ui}).\nNext: cd ${dir} && npm install && npm run dev`,
      );
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
} else if (command === 'theme') {
  // The app throws on an invalid theme file at startup; this catches it before a build ships.
  const file = args[0] ?? 'src/theme.json';
  const result = parseTokens(JSON.parse(readFileSync(file, 'utf8')));
  if (result.ok) console.log(`${file}: valid theme tokens`);
  else {
    console.error(`${file}:\n  ${result.errors.join('\n  ')}`);
    process.exit(1);
  }
} else if (command === 'dev') {
  // The design workspace lives in this monorepo (apps/workspace).
  const workspace = new URL(
    '../../../apps/workspace/tools/texo.mts',
    import.meta.url,
  ).pathname;
  spawn(process.execPath, [workspace, 'dev', ...args], { stdio: 'inherit' }).on(
    'exit',
    (code) => process.exit(code ?? 0),
  );
} else {
  console.error(
    'usage: texo init <dir> [--platform] | texo theme [file] | texo dev [path]\n       in a platform app (texo.app.ts): texo gen | build | dev | load | watch | deploy',
  );
  process.exit(2);
}
