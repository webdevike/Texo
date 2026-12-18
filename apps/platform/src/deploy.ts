// Node-only helpers for deploying an app (cwd = the app): secrets and `alchemy deploy` of the platform's alchemy.run.ts.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import type { Stage, TexoAppConfig } from './app';

const bin = (name: string) =>
  fileURLToPath(new URL(`../node_modules/.bin/${name}`, import.meta.url));
export const wranglerBin = bin('wrangler');

/** Reads `<app.secrets><key>` (never logged). */
export const secret = (app: TexoAppConfig, key: string) =>
  readFileSync(app.secrets.replace(/^~(?=\/)/, homedir()) + key, 'utf8').trim();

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
