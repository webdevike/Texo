// Node-only helpers for deploying an app (cwd = the app): secrets and `alchemy deploy` of the platform's alchemy.run.ts.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Stage, TexoAppConfig } from './app';

/** A dependency's binary: in this package's node_modules/.bin, else the nearest one above (an installed package's app). */
function bin(name: string) {
  for (
    let dir = fileURLToPath(new URL('..', import.meta.url));
    ;
    dir = dirname(dir)
  ) {
    const path = join(dir, 'node_modules/.bin', name);
    if (existsSync(path)) return path;
    if (dirname(dir) === dir) throw Error(`No ${name} binary installed`);
  }
}
export const wranglerBin = () => bin('wrangler');

/** Reads `<app.secrets><key>` (never logged). */
export function secret(app: TexoAppConfig, key: string) {
  if (!app.secrets)
    throw Error(
      'texo.app.ts has no secrets path: the cloud stages need it (a local app runs with texo dev)',
    );
  return readFileSync(
    app.secrets.replace(/^~(?=\/)/, homedir()) + key,
    'utf8',
  ).trim();
}

/** Builds the layers and deploys the Worker + D1 of one stage. Throws the layer guard's message when the build refuses. */
export function deployStage(stage: Stage) {
  try {
    execFileSync(
      bin('alchemy'),
      [
        'deploy',
        fileURLToPath(new URL('./alchemy.run.ts', import.meta.url)),
        '--stage',
        stage,
      ],
      {
        stdio: ['ignore', 'inherit', 'pipe'],
        encoding: 'utf8',
        env: { ...process.env, ALCHEMY_TELEMETRY_DISABLED: '1' },
      },
    );
  } catch (e) {
    const stderr =
      e && typeof e === 'object' && 'stderr' in e ? String(e.stderr) : '';
    process.stderr.write(stderr);
    throw Error(
      stderr.match(/(Layer guard: [^\n]*)/)?.[1] ??
        'Build or deploy failed, see the log',
    );
  }
}
