// The local stage (`texo dev`, `texo load --stage local`), cwd = the app: the app's Worker on 127.0.0.1 with its
// database in .texo/local.sqlite, and the watcher target that builds on this machine. A preview is a kept build
// (builds/<id>/) served from the same origin at /v/<id>/; Publish rebuilds dist/, which the server serves as it is.
// Nothing here talks to the network beyond 127.0.0.1.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import type { D1Database } from '@cloudflare/workers-types';
import type { TexoAppConfig } from './app';
import { buildId, buildLayers } from './build';
import type { DataConfig } from './data';
import { memoryD1 } from './testing';
import type { WatchTarget } from './watch';
import { createWorker, type Env } from './worker';

/** The local stage's state, inside the app (gitignored). */
export const localDir = '.texo';
export const localDatabase = join(localDir, 'local.sqlite');
const previewDir = join(localDir, 'preview');

/**
 * An app's `load.ts` default export: puts real rows into a stage's database, outside migrations, from files in the
 * data directory (gitignored: customer data never goes in Git or in seed migrations). Runs with `texo load`.
 */
export type TexoLoad = (
  db: D1Database,
  ctx: { dataDir: string },
) => unknown | Promise<unknown>;

/** The Worker's static assets from disk: dist/, and each kept build at /v/<id>/ straight from builds/<id>/. */
export function localAssets(appDir: string): Env['ASSETS'] {
  const dist = resolve(appDir, 'dist'),
    builds = resolve(appDir, 'builds');
  return {
    async fetch(url) {
      const path = decodeURIComponent(new URL(url).pathname);
      const kept = /^\/v\/([0-9a-f]{12})(\/.*)$/.exec(path);
      const root = kept ? join(builds, kept[1]!) : dist;
      const rest = kept ? kept[2]! : path;
      const file = resolve(
        root,
        '.' + (rest.endsWith('/') ? rest + 'index.html' : rest),
      );
      if (
        !file.startsWith(root + sep) ||
        !existsSync(file) ||
        !statSync(file).isFile()
      )
        return new Response('Not found', { status: 404 });
      return new Response(Bun.file(file));
    },
  };
}

export type LocalServer = {
  /** `http://127.0.0.1:<port>` */
  origin: string;
  /** The watcher's bearer token for this server. */
  token: string;
  stop(): void;
};

/** Serves the app's Worker on 127.0.0.1 (`port` 0 = any free port) with the file-backed database. */
export function serveLocal(
  app: TexoAppConfig,
  data: DataConfig,
  {
    appDir = process.cwd(),
    port = 8787,
    token = randomBytes(24).toString('hex'),
  }: { appDir?: string; port?: number; token?: string } = {},
): LocalServer {
  mkdirSync(join(appDir, localDir), { recursive: true });
  const worker = createWorker(app, data);
  const env: Env = {
    DB: memoryD1(appDir, join(appDir, localDatabase)),
    ASSETS: localAssets(appDir),
    WATCHER: token,
    STAGE: 'local',
  };
  const server = Bun.serve({
    hostname: '127.0.0.1',
    port,
    fetch: (req) => worker.fetch(req, env),
  });
  return {
    origin: `http://127.0.0.1:${server.port}`,
    token,
    stop: () => void server.stop(true),
  };
}

/**
 * The watcher target for the local stage at `origin`: a preview builds into .texo/preview (kept in builds/<id>/,
 * served at /v/<id>/ beside the published app), Publish builds into dist/. `texo dev` built dist/ before starting.
 */
export function localTarget(
  app: TexoAppConfig,
  origin: string,
  token: string,
): WatchTarget {
  let built = '';
  return {
    origin,
    token,
    baseline: async () => buildId(app),
    async deploy(stage) {
      built = await buildLayers(app, {
        outDir: stage === 'preview' ? previewDir : 'dist',
        versions: false,
      });
    },
    verify: async (stage) => ({
      build: built,
      url: stage === 'preview' ? `/v/${built}` : '',
    }),
  };
}

/**
 * `texo load --stage local`: runs the app's load.ts against the local database, from `dataDir`. Refuses a data
 * directory Git would track.
 */
export async function runLoad(appDir: string, dataDir: string) {
  const hook = join(appDir, 'load.ts');
  if (!existsSync(hook))
    throw Error(
      'No load.ts: export default async (db, { dataDir }) => { ... } puts rows into the database',
    );
  if (!existsSync(dataDir)) throw Error(`No data directory ${dataDir}`);
  try {
    execFileSync('git', ['check-ignore', '-q', dataDir], {
      cwd: appDir,
      stdio: 'ignore',
    });
  } catch (e) {
    // 1: tracked or trackable; 128: not a Git checkout (nothing to keep the data out of).
    if (e && typeof e === 'object' && 'status' in e && e.status === 1)
      throw Error(
        `${dataDir} is not gitignored: customer data never goes in Git (add it to .gitignore)`,
      );
  }
  mkdirSync(join(appDir, localDir), { recursive: true });
  const db = memoryD1(appDir, join(appDir, localDatabase));
  // The app's module, located by its directory at run time.
  const load = (await import(hook)).default as TexoLoad;
  return load(db, { dataDir: resolve(appDir, dataDir) });
}
