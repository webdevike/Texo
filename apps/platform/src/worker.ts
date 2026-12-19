// The app's Worker: static assets (shell, layer builds, kept builds), the table API, the assistant's conversation
// (chat.ts) and the changes/versions API the shell and the watcher share. The generated worker.gen.ts calls
// createWorker with the app's config.
import type { D1Database } from '@cloudflare/workers-types';
import { z } from 'zod';
import {
  isAdmin,
  isUser,
  origin,
  stageLabel,
  type StageName,
  type TexoAppConfig,
} from './app';
import { createTableApi } from './api';
import type { LoopStatus } from './assistant';
import { next } from './change.machine';
import { Activity, createChatApi } from './chat';
import type { DataConfig } from './data';
import { pageName, pathProblem } from './pages';

export type Env = {
  DB: D1Database;
  ASSETS: { fetch(url: string): Promise<Response> };
  WATCHER: string;
  /** `prod` and `preview` on workers.dev; `local` under `texo dev` (one stage: its previews are kept builds). */
  STAGE: StageName;
  /** `texo dev` only: its change loop's status, as the watcher and `texo dev` report it (`POST /api/loop`). */
  LOOP?: { status: LoopStatus | null };
};
type Job = {
  id: string;
  state: string;
  prompt: string;
  url: string | null;
  user: string;
  chat: number;
  revision: string | null;
};
const error = (msg: string, status = 400) => new Response(msg, { status });
const sha = /^[0-9a-f]{40}$/,
  build = /^[0-9a-f]{12}$/;
const Loop = z.union([
  z.object({ state: z.literal('running') }),
  z.object({
    state: z.enum(['paused', 'stopped']),
    reason: z.string().min(1).max(300),
  }),
]);
const Body = z
  .object({
    action: z.string(),
    prompt: z.string(),
    n: z.number(),
    url: z.string(),
    error: z.string(),
    commit: z.string(),
    build: z.string(),
    who: z.string(),
    layer: z.string(),
    page: z.string(),
    from: z.string(),
    /** `ready`: what the builder says it changed, and one suggested next ask. */
    summary: z.string().max(500),
    next: z.string().max(60),
    /** `ready`: the page the round made or changed (its `pages.json` path and title), for the chat to link to. */
    opens: z.object({
      path: z.string().refine((p) => pathProblem(p) === null),
      title: z.string().trim().min(1).max(40),
    }),
    /** `step` (watcher): where the builder is, and what it is doing right now in plain words. */
    step: z.enum(['planning', 'building', 'checking']),
    activity: z.string().max(200),
    /** `step`: the page spec the builder is writing, as far as it has come ('' clears it). */
    spec: z.string().max(20000),
    /** `step`, `ready`, `fail` (watcher): what the builder did for this round so far, its activity tree. */
    parts: Activity,
  })
  .partial();

export function createWorker(app: TexoAppConfig, data: DataConfig) {
  const tableApi = createTableApi(app, data);
  const chat = createChatApi(app, data, tableApi);
  // The cloud stages' origins; a local-only app has none (its previews are served from its own origin).
  const cloud = app.workersSubdomain
    ? { prod: origin(app, 'prod'), preview: origin(app, 'preview') }
    : null;
  const previewSource = cloud ? ' ' + cloud.preview : '';
  return {
    /** HEAD answers as GET would, without the body, on every route (pages, assets and the API). */
    async fetch(req: Request, env: Env) {
      if (req.method !== 'HEAD') return serve(req, env);
      const res = await serve(new Request(req, { method: 'GET' }), env);
      return new Response(null, {
        status: res.status,
        statusText: res.statusText,
        headers: res.headers,
      });
    },
  };
  async function serve(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url),
      path = url.pathname;
    if (!path.startsWith('/api/')) {
      let file = await env.ASSETS.fetch(req.url);
      // A page URL (/orders/3) is the shell, which routes in the browser: deep links and reloads open the page.
      if (
        file.status === 404 &&
        req.method === 'GET' &&
        !/^\/(u|v|assets)\//.test(path) &&
        !/\.\w+$/.test(path)
      )
        file = await env.ASSETS.fetch(new URL('/', req.url).href);
      const res = new Response(file.body, {
        status: file.status,
        headers: file.headers,
      });
      // /assets and /v/<build> are content-addressed; everything else must be fresh after a deploy.
      res.headers.set(
        'Cache-Control',
        /^\/(assets|v)\//.test(path)
          ? 'public, max-age=31536000, immutable'
          : 'no-store',
      );
      if (env.STAGE === 'preview' && cloud)
        res.headers.set('Access-Control-Allow-Origin', cloud.prod);
      res.headers.set(
        'Content-Security-Policy',
        `default-src 'none'; script-src 'self'${previewSource}; style-src 'self' 'unsafe-inline'${previewSource}; font-src 'self' data:${previewSource}; img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      );
      return res;
    }
    // The shell's stage badge.
    if (path === '/api/stage')
      return Response.json({
        stage: env.STAGE,
        label: stageLabel[env.STAGE],
      });
    if (env.STAGE !== 'prod' && env.STAGE !== 'local')
      return error('Read-only preview', 403);
    const db = env.DB;
    if (path.startsWith('/api/t/')) return tableApi(req, db, path.slice(7));
    if (path === '/api/search' && req.method === 'GET')
      return tableApi.search(req, db);
    const watcher =
      req.headers.get('Authorization') === 'Bearer ' + env.WATCHER;
    const who = req.headers.get('X-User');
    const key = path.slice(5);
    if (key === 'loop' && env.LOOP && watcher) {
      const parsed = Loop.safeParse(await req.json().catch(() => null));
      if (!parsed.success) return error('Bad loop status');
      env.LOOP.status = parsed.data;
      // Nothing would ever answer an open turn: each fails in its chat with the reason.
      if (parsed.data.state === 'stopped')
        await chat.stopTurns(db, parsed.data.reason);
      return Response.json({ ok: true });
    }
    const answered = await chat.handle(
      req,
      db,
      key,
      watcher,
      env.LOOP?.status ?? null,
    );
    if (answered) return answered;
    // The builder's prompt is model-bound: stored personal values in it are replaced (chat.ts `forBuilder`).
    if (key === 'pending' && watcher)
      return Response.json(
        await chat.forBuilder(
          db,
          await db
            .prepare(
              "SELECT * FROM changes WHERE state IN ('queued','approved','revising') LIMIT 1",
            )
            .first<
              Job & { instruction: string | null; revision: string | null }
            >(),
        ),
      );
    if (key === 'versions' && req.method === 'GET') {
      const layer = url.searchParams.get('layer') ?? '';
      return Response.json(
        (
          await db
            .prepare(
              "SELECT n,layer,build,at,prompt,who FROM versions WHERE layer IN (?,'base') ORDER BY n DESC",
            )
            .bind(layer)
            .all()
        ).results,
      );
    }
    const job = await db
      .prepare('SELECT * FROM changes WHERE id=?')
      .bind(key)
      .first<Job>();
    if (req.method === 'GET')
      return job ? Response.json(job) : error('Unknown request', 404);
    if (
      req.method !== 'POST' ||
      req.headers.get('Content-Type') !== 'application/json'
    )
      return error('Expected JSON');
    const parsed = Body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return error('Bad request');
    const body = parsed.data;
    if (['new', 'restore', 'promote'].includes(key) && !isUser(app, who))
      return error('Pick a user', 401);
    const name = isUser(app, who) ? app.users[who]!.name : '';
    if (key === 'new') {
      const id = crypto.randomUUID();
      if (!body.prompt?.trim() || body.prompt.length > 500)
        return error('Enter a short request');
      const result = await db
        .prepare(
          "INSERT OR IGNORE INTO changes(id,prompt,state,who,user) VALUES(?,?,'queued',?,?)",
        )
        .bind(id, body.prompt.trim(), name, who)
        .run();
      return result.meta.changes
        ? Response.json({ id })
        : error('Another change is in progress.', 409);
    }
    if (key === 'restore') {
      // an already published version of your layer (or base, admins only): Restore is the approval
      const id = crypto.randomUUID();
      const layers = isAdmin(app, who) ? [who!, 'base'] : [who!];
      const result = await db
        .prepare(
          `INSERT OR IGNORE INTO changes(id,prompt,state,who,user,kind,restore) SELECT ?,'Restore '||layer||' version '||n||': '||prompt,'approved',?,layer,'restore',commit_sha FROM versions v WHERE n=? AND layer IN (${layers.map(() => '?').join(',')}) AND n<(SELECT max(n) FROM versions WHERE layer=v.layer)`,
        )
        .bind(id, name, Number(body.n), ...layers)
        .run();
      return result.meta.changes
        ? Response.json({ id })
        : error(
            'Another change is in progress, that version is live, or it is not yours.',
            409,
          );
    }
    if (key === 'promote') {
      // admin: make one user's page (its file and pages.json entry) the team default in base/
      if (!isAdmin(app, who))
        return error('Only an admin can change the team default', 403);
      // The watcher checks that the page is in the user's layer; the Worker has no layer files.
      if (!isUser(app, body.from) || !pageName.test(body.page ?? ''))
        return error('Bad page');
      // Queued: the watcher accepts a page that already works for every viewer, else has it rewritten for a preview.
      const id = crypto.randomUUID();
      const result = await db
        .prepare(
          "INSERT OR IGNORE INTO changes(id,prompt,state,who,user,kind,page) VALUES(?,?,'queued',?,'base','promote',?)",
        )
        .bind(
          id,
          `Make ${app.users[body.from]!.name}'s ${body.page} the team default`,
          name,
          body.from + '/' + body.page,
        )
        .run();
      return result.meta.changes
        ? Response.json({ id })
        : error('Another change is in progress.', 409);
    }
    if (key === 'versions' && watcher) {
      // baseline per layer before its first publish
      if (!sha.test(body.commit ?? '') || !build.test(body.build ?? ''))
        return error('Bad version');
      await db
        .prepare(
          'INSERT INTO versions(layer,commit_sha,build,at,prompt,who) SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM versions WHERE layer=?)',
        )
        .bind(
          body.layer,
          body.commit,
          body.build,
          new Date().toISOString(),
          String(body.prompt),
          String(body.who),
          body.layer,
        )
        .run();
      return Response.json({ ok: true });
    }
    if (job && watcher && body.action === 'step' && body.step) {
      // Progress while a round is made; not a transition.
      await db
        .prepare(
          "UPDATE changes SET step=?, activity=?, spec=coalesce(?, spec), parts=coalesce(?, parts) WHERE id=? AND state IN ('editing','revising')",
        )
        .bind(
          body.step,
          body.activity ?? null,
          body.spec ?? null,
          body.parts ? JSON.stringify(body.parts) : null,
          key,
        )
        .run();
      return Response.json({ id: key, step: body.step });
    }
    const actions = [
      'approve',
      'discard',
      'revise',
      ...(watcher
        ? (['claim', 'accept', 'ready', 'publish', 'done', 'fail'] as const)
        : []),
    ] as const;
    const action = actions.find((a) => a === body.action);
    if (!job || !action) return error('Forbidden', 403);
    // A step back to an earlier round of the draft (the instruction for a new round comes through the chat).
    if (action === 'revise' && !(body.n && Number.isInteger(body.n)))
      return error('Which round?');
    // Your own change, or an admin reviewing a change to the team default (a Promote).
    if (
      !watcher &&
      job.user !== who &&
      !(job.user === 'base' && isAdmin(app, who))
    )
      return error('Not your change', 403);
    const state = next(job.state, action);
    if (!state) return error('Invalid transition', 409);
    if (
      state === 'live' &&
      (!sha.test(body.commit ?? '') || !build.test(body.build ?? ''))
    )
      return error('Bad version');
    const update = db
      .prepare(
        // A new round starts its activity afresh; the round's last one stays with the draft until then.
        'UPDATE changes SET state=?,url=?,error=?,step=?,activity=NULL,spec=NULL,revision=?,parts=CASE WHEN ? IS NOT NULL THEN ? WHEN ? THEN NULL ELSE parts END WHERE id=? AND state=?',
      )
      .bind(
        state,
        action === 'ready' ? (body.url ?? null) : job.url,
        // A failed round of a draft keeps its error too (back in preview), until the next round.
        action === 'fail' ? (body.error ?? '').slice(0, 2000) : null,
        action === 'claim' ? 'planning' : null,
        action === 'revise' ? `back:${body.n}` : job.revision,
        body.parts ? JSON.stringify(body.parts) : null,
        body.parts ? JSON.stringify(body.parts) : null,
        action === 'claim' || action === 'revise' ? 1 : 0,
        key,
        job.state,
      );
    const [result] = await db.batch(
      state !== 'live'
        ? [update]
        : [
            update,
            db
              .prepare(
                "INSERT INTO versions(id,layer,commit_sha,build,at,prompt,who) SELECT id,user,?,?,?,prompt,coalesce(who,'Unknown') FROM changes WHERE id=? AND state='live'",
              )
              .bind(body.commit, body.build, new Date().toISOString(), key),
          ],
    );
    if (!result!.meta.changes) return error('Request changed', 409);
    if (job.chat) {
      if (action === 'ready')
        await chat.noteChange(db, key, {
          summary: body.summary?.trim() || null,
          next: body.next?.trim() || null,
          opens: body.opens ?? null,
        });
      else if (action === 'fail' && job.state === 'revising')
        await chat.noteRevisionFailed(db, key);
      else if (['live', 'failed', 'discarded', 'revising'].includes(state))
        await chat.noteChange(db, key);
    }
    return Response.json({ id: key, state });
  }
}
