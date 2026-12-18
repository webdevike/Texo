// HEAD answers as GET does, without the body: page routes (the shell), assets, misses and the API.
import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { TexoAppConfig } from './app';
import type { DataConfig } from './data';
import { tablesSql } from './gen';
import { memoryD1 } from './testing';
import { createWorker, type Env } from './worker';

const data: DataConfig = {
  page_limit: 100,
  rate_limit_per_minute: 1000,
  roles: { viewer: ['read'] },
  tables: { techs: { fields: { name: { type: 'text', required: true } } } },
};
const app: TexoAppConfig = {
  name: 'techs',
  title: 'Techs',
  description: '',
  apiModule: '@techs/api',
  users: {
    pat: {
      name: 'Pat',
      title: 'manager',
      role: 'viewer',
      scope: {},
      scopeLabel: 'every tech',
    },
  },
};
const dir = mkdtempSync(join(tmpdir(), 'texo-worker-'));
mkdirSync(join(dir, 'migrations'));
writeFileSync(join(dir, 'migrations/0002_tables.sql'), tablesSql(data));
const files: Record<string, string> = {
  '/': '<!doctype html><div id="root"></div>',
  '/assets/shell-1a2b.js': 'console.log(1)',
};
const env: Env = {
  DB: memoryD1(dir),
  ASSETS: {
    async fetch(url) {
      const body = files[new URL(url).pathname];
      return body === undefined
        ? new Response('Not found', { status: 404 })
        : new Response(body, {
            headers: {
              'Content-Type': url.endsWith('.js')
                ? 'text/javascript'
                : 'text/html',
            },
          });
    },
  },
  WATCHER: 'token',
  STAGE: 'local',
};
const worker = createWorker(app, data);

test('HEAD answers every route as GET does, without the body', async () => {
  for (const [path, status] of [
    ['/', 200],
    ['/techs', 200],
    ['/techs/3/log', 200],
    ['/assets/shell-1a2b.js', 200],
    ['/assets/gone.js', 404],
    ['/api/stage', 200],
    ['/api/t/techs', 200],
    ['/api/search?q=ann', 200],
    ['/api/t/nope', 404],
  ] as const) {
    const at = (method: string) =>
      worker.fetch(
        new Request('http://texo.test' + path, {
          method,
          headers: { 'X-User': 'pat' },
        }),
        env,
      );
    const [get, head] = [await at('GET'), await at('HEAD')];
    expect([path, get.status, head.status]).toEqual([path, status, status]);
    expect(Object.fromEntries(head.headers)).toEqual(
      Object.fromEntries(get.headers),
    );
    expect(await head.text()).toBe('');
    expect((await get.text()).length).toBeGreaterThan(0);
  }
});
