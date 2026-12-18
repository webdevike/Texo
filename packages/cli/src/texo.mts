#!/usr/bin/env node
/**
 * texo init <dir> [--ui <npm spec>] [--name <package name>]   create a ready Texo app
 * texo theme [file]                                          check a theme file (default src/theme.json)
 * texo dev [path]                                            (monorepo only) run the workspace
 */
import { readFileSync } from 'node:fs';
import { parseTokens } from '@texo/tokens';

import { initApp, DEFAULT_UI_SPEC } from './init.ts';

const [command, ...args] = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args.splice(i, 2)[1] : undefined;
};

if (command === 'init') {
  const ui = flag('ui') ?? DEFAULT_UI_SPEC;
  const name = flag('name');
  const [dir] = args;
  if (!dir) {
    console.error(
      'usage: texo init <dir> [--ui <npm spec>] [--name <package name>]',
    );
    process.exit(2);
  }
  try {
    const files = initApp(dir, { ui, name });
    console.log(
      `Created ${dir} (${files.length} files, @texo/ui ${ui}).\nNext: cd ${dir} && npm install && npm run dev`,
    );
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
  const { spawn } = await import('node:child_process');
  const workspace = new URL(
    '../../../apps/workspace/tools/texo.mts',
    import.meta.url,
  ).pathname;
  spawn(process.execPath, [workspace, 'dev', ...args], { stdio: 'inherit' }).on(
    'exit',
    (code) => process.exit(code ?? 0),
  );
} else {
  console.error('usage: texo init <dir> | texo theme [file] | texo dev [path]');
  process.exit(2);
}
