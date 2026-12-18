// The assistant's server side, in the app's Worker: each user's conversation, the turns the watcher answers, and the
// record changes the assistant proposes. Every tool the watcher runs for a turn acts as the turn's own user, read
// from the turn row (never from the model's output): reads go through the table API in that user's scope (`mine`),
// and a proposed record change is checked for role, scope and fields, then waits for that user's Confirm.
//   GET  /api/chat                     the conversation (live changes and actions joined), the open turn and question
//   POST /api/chat {text}              a message (it answers the open question, if any); queues a turn
//   GET  /api/turns/pending            watcher: the oldest queued turn with its history and the user's draft
//   POST /api/turns/<id> {action,...}  watcher: claim, say, query, change, revise, decide, propose, done, fail
//   POST /api/actions/<id> {action}    the user: confirm or cancel a proposed record change
import type { D1Database } from '@cloudflare/workers-types';
import { z } from 'zod';
import { isUser, type TexoAppConfig, type TexoScopeValue } from './app';
import { where } from './api';
import {
  changeNote,
  changeStatus,
  changeSteps,
  draftReplies,
  type AssistantAction,
  type AssistantChange,
  type AssistantData,
  type AssistantMessage,
  type AssistantQuestion,
  type AssistantReply,
  type ChangeState,
  type ChangeStep,
} from './assistant';
import type { DataConfig } from './data';
import { next } from './change.machine';

type Bind = string | number | null;
type TableApi = (
  req: Request,
  db: D1Database,
  path: string,
) => Promise<Response>;
/** What a message row's `body` holds. */
type Body = {
  text?: string;
  bubbles?: string[];
  data?: AssistantData;
  replies?: AssistantReply[];
  question?: Omit<AssistantQuestion, 'id'>;
  change?: string;
  round?: number;
  action?: string;
};
type ChangeRow = {
  id: string;
  state: ChangeState;
  prompt: string;
  error: string | null;
  user: string;
  url: string | null;
  step: ChangeStep | null;
  chat: number;
};
type ActionRow = {
  id: string;
  user: string;
  turn: string | null;
  tbl: string;
  op: 'update' | 'create';
  record: number | null;
  payload: string;
  before: string | null;
  title: string;
  state: AssistantAction['state'];
  error: string | null;
  result: number | null;
};
type RoundRow = {
  change_id: string;
  n: number;
  prompt: string;
  summary: string | null;
};

const fail = (msg: string, status = 400) =>
  Response.json({ error: msg }, { status });
const now = () => new Date().toISOString();
/** How much of the conversation the page and the model get. */
const pageSize = 100,
  historySize = 24;

const value = z.union([z.string().max(500), z.number(), z.null()]);
const Message = z
  .object({
    bubbles: z.array(z.string().trim().min(1).max(1200)).max(6),
    data: z.unknown(),
    replies: z
      .array(
        z.object({
          label: z.string().trim().min(1).max(40),
          send: z.string().max(500).optional(),
          act: z.enum(['publish', 'discard', 'refine']).optional(),
        }),
      )
      .max(4),
    question: z.object({
      text: z.string().trim().min(1).max(500),
      options: z
        .array(
          z.object({
            label: z.string().trim().min(1).max(60),
            description: z.string().max(200).optional(),
          }),
        )
        .max(5),
    }),
  })
  .partial();
const TurnBody = z.object({
  action: z.enum([
    'claim',
    'say',
    'query',
    'change',
    'revise',
    'decide',
    'propose',
    'done',
    'fail',
  ]),
  message: Message.optional(),
  error: z.string().max(500).optional(),
  // query
  table: z.string().optional(),
  kind: z.enum(['list', 'sum', 'row']).optional(),
  by: z.array(z.string()).max(3).optional(),
  id: z.number().int().positive().optional(),
  filters: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
  sort: z.string().max(200).optional(),
  limit: z.number().int().positive().max(100).optional(),
  // change, revise, decide
  prompt: z.string().trim().min(1).max(4000).optional(),
  round: z.number().int().positive().optional(),
  decision: z.enum(['publish', 'discard']).optional(),
  // propose
  op: z.enum(['update', 'create']).optional(),
  values: z.record(z.string(), value).optional(),
  title: z.string().trim().min(1).max(120).optional(),
});

const parseBody = (row: { body: string }) => JSON.parse(row.body) as Body;

/** A change as its card shows it: steps, a one-line status and the draft's rounds. */
function changeView(row: ChangeRow, rounds: RoundRow[]): AssistantChange {
  // A chat change fails while it is made (no round yet) or while it is published.
  const last: ChangeState =
    row.state === 'failed'
      ? rounds.length
        ? 'publishing'
        : 'editing'
      : row.state === 'discarded'
        ? 'preview'
        : row.state;
  const steps = changeSteps(row.state, row.error, last, row.step);
  return {
    id: row.id,
    prompt: row.prompt,
    state: row.state,
    error: row.error,
    steps,
    status: changeStatus(steps, row.state),
    rounds: rounds.map((r) => ({
      n: r.n,
      prompt: r.prompt,
      summary: r.summary ?? '',
    })),
  };
}

function actionView(row: ActionRow): AssistantAction {
  const payload = JSON.parse(row.payload) as Record<string, Bind>;
  const before = row.before
    ? (JSON.parse(row.before) as Record<string, Bind>)
    : {};
  return {
    id: row.id,
    title: row.title,
    table: row.tbl,
    op: row.op,
    record: row.op === 'update' ? row.record : row.result,
    changes: Object.entries(payload).map(([field, to]) => ({
      field,
      from: before[field] ?? null,
      to,
    })),
    state: row.state,
    error: row.error,
  };
}

const placeholders = (n: number) => Array(n).fill('?').join(',');

export function createChatApi(
  app: TexoAppConfig,
  data: DataConfig,
  tableApi: TableApi,
) {
  const can = (user: string, need: 'read' | 'write') =>
    (data.roles[app.users[user]!.role] ?? []).includes(need);

  async function insert(
    db: D1Database,
    user: string,
    role: string,
    turn: string | null,
    body: Body,
  ) {
    await db
      .prepare(
        'INSERT INTO assistant_messages(user,role,turn,at,body) VALUES(?,?,?,?,?)',
      )
      .bind(user, role, turn, now(), JSON.stringify(body))
      .run();
  }

  /** Reads a table as `user`, through the table API: the same validation, role check and scope as their pages. */
  async function read(
    db: D1Database,
    user: string,
    path: string,
    params: URLSearchParams,
  ) {
    const res = await tableApi(
      new Request(`http://texo.local/api/t/${path}?${params}`, {
        headers: { 'X-User': user },
      }),
      db,
      path,
    );
    const json: unknown = await res.json();
    if (!res.ok)
      throw Error(
        json && typeof json === 'object' && 'error' in json
          ? String(json.error)
          : 'Read failed',
      );
    return json;
  }

  /**
   * Group totals by a reference field get the referenced row's name as `<field>_label` (the referenced table's first
   * text field: a truck's name, not its id), so the model and the charts read names. Only rows the groups reference.
   */
  async function labelRefs(
    db: D1Database,
    table: string,
    by: string[],
    rows: Record<string, Bind>[],
  ) {
    for (const field of by) {
      const f = data.tables[table]!.fields[field];
      if (f?.type !== 'ref' || !f.table) continue;
      const label = Object.entries(data.tables[f.table]!.fields).find(
        ([, g]) => g.type === 'text',
      )?.[0];
      const ids = [
        ...new Set(
          rows.flatMap((r) => (typeof r[field] === 'number' ? [r[field]] : [])),
        ),
      ];
      if (!label || !ids.length) continue;
      const found = (
        await db
          .prepare(
            `SELECT id, ${label} AS label FROM ${f.table} WHERE id IN (${placeholders(ids.length)})`,
          )
          .bind(...ids)
          .all<{ id: number; label: Bind }>()
      ).results;
      const names = new Map(found.map((r) => [r.id, r.label]));
      for (const row of rows)
        row[field + '_label'] = names.get(Number(row[field])) ?? null;
    }
    return rows;
  }

  /** The row `id` of `table` when `user` may see it (their scope), else null. */
  async function rowInScope(
    db: D1Database,
    user: string,
    table: string,
    id: number,
  ) {
    const w = where(
      data,
      table,
      new URLSearchParams({ mine: '1', id: String(id) }),
      app.users[user]!.scope,
    );
    return db
      .prepare(`SELECT * FROM ${table}${w.sql}`)
      .bind(...w.binds)
      .first<Record<string, Bind>>();
  }

  /**
   * Why `values` would put a row of `table` outside `user`'s scope (a scoped field set to another value, or a reference
   * to a row they cannot see), or null when they stay inside it.
   */
  async function outOfScope(
    db: D1Database,
    user: string,
    table: string,
    values: Record<string, Bind>,
  ) {
    const own = app.users[user]!.scope[table] ?? {};
    for (const [field, allowed] of Object.entries(own) as [
      string,
      TexoScopeValue,
    ][]) {
      if (!Object.hasOwn(values, field)) continue;
      const list = typeof allowed === 'object' ? allowed : [allowed];
      if (!list.some((a) => a === values[field]))
        return `${field} must stay within your scope (${app.users[user]!.scopeLabel})`;
    }
    for (const [field, f] of Object.entries(data.tables[table]!.fields)) {
      const ref = values[field];
      if (f.type !== 'ref' || !f.table || typeof ref !== 'number') continue;
      if (!(await rowInScope(db, user, f.table, ref)))
        return `${field} ${ref} is not one of yours (${app.users[user]!.scopeLabel})`;
    }
    return null;
  }

  /** A proposed record change checked as `user` would make it: role, table, fields, scope. Throws the refusal. */
  async function checkProposal(
    db: D1Database,
    user: string,
    table: string,
    op: 'update' | 'create',
    record: number | null,
    values: Record<string, Bind>,
  ) {
    if (!can(user, 'write'))
      throw Error(`Your role (${app.users[user]!.role}) cannot change records`);
    if (!Object.hasOwn(data.tables, table))
      throw Error(`Unknown table ${table}`);
    const { fields } = data.tables[table]!;
    const unknown = Object.keys(values).find((k) => !Object.hasOwn(fields, k));
    if (unknown !== undefined) throw Error(`Unknown field ${table}.${unknown}`);
    if (!Object.keys(values).length) throw Error('Nothing to change');
    let before: Record<string, Bind> | null = null;
    if (op === 'update') {
      if (!record) throw Error('Which record? An update needs its id');
      const row = await rowInScope(db, user, table, record);
      if (!row)
        throw Error(`${table} ${record} does not exist or is not yours`);
      before = Object.fromEntries(
        Object.keys(values).map((k) => [k, row[k] ?? null]),
      );
    } else {
      const missing = Object.keys(fields).find(
        (k) =>
          fields[k]!.required &&
          (values[k] === undefined || values[k] === null),
      );
      if (missing !== undefined)
        throw Error(`A new ${table} row needs ${missing}`);
    }
    const scope = await outOfScope(db, user, table, values);
    if (scope) throw Error(scope);
    return before;
  }

  /** The conversation as the page shows it. */
  async function conversation(db: D1Database, user: string) {
    const rows = (
      await db
        .prepare(
          'SELECT n,role,at,body FROM (SELECT * FROM assistant_messages WHERE user=? ORDER BY n DESC LIMIT ?) ORDER BY n',
        )
        .bind(user, pageSize)
        .all<{
          n: number;
          role: 'user' | 'assistant';
          at: string;
          body: string;
        }>()
    ).results;
    const bodies = rows.map(parseBody);
    const changeIds = [
      ...new Set(bodies.flatMap((b) => (b.change ? [b.change] : []))),
    ];
    const actionIds = [
      ...new Set(bodies.flatMap((b) => (b.action ? [b.action] : []))),
    ];
    const changes = new Map<string, AssistantChange>();
    if (changeIds.length) {
      const [found, rounds] = await db.batch([
        db
          .prepare(
            `SELECT * FROM changes WHERE id IN (${placeholders(changeIds.length)})`,
          )
          .bind(...changeIds),
        db
          .prepare(
            `SELECT * FROM assistant_rounds WHERE change_id IN (${placeholders(changeIds.length)}) ORDER BY n`,
          )
          .bind(...changeIds),
      ]);
      for (const row of found!.results as ChangeRow[])
        changes.set(
          row.id,
          changeView(
            row,
            (rounds!.results as RoundRow[]).filter(
              (r) => r.change_id === row.id,
            ),
          ),
        );
    }
    const actions = new Map<string, AssistantAction>();
    if (actionIds.length)
      for (const row of (
        await db
          .prepare(
            `SELECT * FROM assistant_actions WHERE id IN (${placeholders(actionIds.length)})`,
          )
          .bind(...actionIds)
          .all<ActionRow>()
      ).results)
        actions.set(row.id, actionView(row));
    const messages = rows.map((row, i): AssistantMessage => {
      const body = bodies[i]!;
      const bubbles = body.bubbles ?? [];
      return {
        id: String(row.n),
        role: row.role,
        text: row.role === 'user' ? (body.text ?? '') : bubbles.join('\n\n'),
        bubbles,
        at: row.at,
        ...(body.change && changes.has(body.change)
          ? { change: changes.get(body.change)! }
          : {}),
        ...(body.round ? { round: body.round } : {}),
        ...(body.question
          ? { question: { id: String(row.n), ...body.question } }
          : {}),
        ...(body.data ? { data: body.data } : {}),
        ...(body.action && actions.has(body.action)
          ? { action: actions.get(body.action)! }
          : {}),
        ...(body.replies?.length ? { replies: body.replies } : {}),
      };
    });
    const question = messages.findLast((m) => m.question)?.question ?? null;
    const turn = await db
      .prepare(
        "SELECT id,state FROM assistant_turns WHERE user=? AND state IN ('queued','running')",
      )
      .bind(user)
      .first<{ id: string; state: string }>();
    // The user's change in progress, wherever it was started (the shell follows it for Current | New).
    const change = await db
      .prepare(
        "SELECT id,state,url,error FROM changes WHERE user=? AND state NOT IN ('live','failed','discarded')",
      )
      .bind(user)
      .first();
    return {
      messages,
      turn,
      question: question && question.answer === null ? question : null,
      change,
    };
  }

  /** The user's change that is a draft (or being made), with its rounds, for the model. */
  async function draft(db: D1Database, user: string) {
    const row = await db
      .prepare(
        "SELECT * FROM changes WHERE user=? AND chat=1 AND state NOT IN ('live','failed','discarded')",
      )
      .bind(user)
      .first<ChangeRow>();
    if (!row) return null;
    const rounds = (
      await db
        .prepare('SELECT * FROM assistant_rounds WHERE change_id=? ORDER BY n')
        .bind(row.id)
        .all<RoundRow>()
    ).results;
    return {
      id: row.id,
      state: row.state,
      prompt: row.prompt,
      rounds: rounds.map((r) => ({
        n: r.n,
        prompt: r.prompt,
        summary: r.summary ?? '',
      })),
    };
  }

  /** The conversation as the model reads it: text, with what each reply showed, proposed or asked in brackets. */
  async function history(db: D1Database, user: string) {
    const { messages } = await conversation(db, user);
    return messages.slice(-historySize).map((m) => ({
      role: m.role,
      text: [
        m.text,
        m.data ? `[showed a ${m.data.kind}]` : '',
        m.question
          ? `[asked: ${m.question.text} (${m.question.options.map((o) => o.label).join(' | ')})]`
          : '',
        m.action
          ? `[proposed: ${m.action.title} -> ${m.action.state}${m.action.error ? ': ' + m.action.error : ''}]`
          : '',
        m.change
          ? `[change ${m.change.state}${m.round ? `, round ${m.round} ready` : ''}]`
          : '',
      ]
        .filter(Boolean)
        .join(' '),
    }));
  }

  async function turnApi(
    db: D1Database,
    id: string,
    body: z.infer<typeof TurnBody>,
  ) {
    const turn = await db
      .prepare('SELECT * FROM assistant_turns WHERE id=?')
      .bind(id)
      .first<{ id: string; user: string; state: string }>();
    if (!turn) return fail('Unknown turn', 404);
    const { user } = turn;
    const message = (extra: Body = {}): Body => ({
      bubbles: body.message?.bubbles ?? [],
      ...(body.message?.data
        ? { data: body.message.data as AssistantData }
        : {}),
      ...(body.message?.replies?.length
        ? { replies: body.message.replies }
        : {}),
      ...(body.message?.question
        ? { question: { ...body.message.question, answer: null } }
        : {}),
      ...extra,
    });
    if (body.action === 'claim') {
      const r = await db
        .prepare(
          "UPDATE assistant_turns SET state='running' WHERE id=? AND state='queued'",
        )
        .bind(id)
        .run();
      return r.meta.changes
        ? Response.json({ ok: true })
        : fail('Turn already claimed', 409);
    }
    if (turn.state !== 'running') return fail('Turn is not running', 409);
    if (body.action === 'done' || body.action === 'fail') {
      if (body.action === 'fail')
        await insert(db, user, 'assistant', id, {
          bubbles: [
            `Sorry, I ran into a problem: ${body.error ?? 'unknown error'}.`,
            'Try asking again.',
          ],
        });
      await db
        .prepare('UPDATE assistant_turns SET state=?, error=? WHERE id=?')
        .bind(
          body.action === 'done' ? 'done' : 'failed',
          body.error ?? null,
          id,
        )
        .run();
      return Response.json({ ok: true });
    }
    if (body.action === 'say') {
      await insert(db, user, 'assistant', id, message());
      return Response.json({ ok: true });
    }
    if (body.action === 'query') {
      // Read only, always in the user's own scope.
      const table = body.table ?? '';
      if (!Object.hasOwn(data.tables, table))
        return fail(`Unknown table ${table}`);
      const params = new URLSearchParams({ mine: '1' });
      for (const [k, v] of Object.entries(body.filters ?? {})) {
        if (k === 'mine') continue;
        params.set(k, String(v));
      }
      if (body.sort) params.set('sort', body.sort);
      if (body.limit) params.set('limit', String(body.limit));
      try {
        if (body.kind === 'row') {
          if (!body.id) return fail('A row read needs its id');
          return Response.json({
            row: await rowInScope(db, user, table, body.id),
          });
        }
        if (body.kind === 'sum') {
          const by = body.by ?? [];
          params.set('by', by.join(','));
          const rows = (await read(db, user, `${table}/sum`, params)) as Record<
            string,
            Bind
          >[];
          return Response.json({ rows: await labelRefs(db, table, by, rows) });
        }
        return Response.json(await read(db, user, table, params));
      } catch (e) {
        return fail((e as Error).message);
      }
    }
    if (body.action === 'change') {
      if (!body.prompt || !body.title)
        return fail('A change needs a title and its instruction');
      const change = crypto.randomUUID();
      // The title is what people see (the card, History, the commit); the builder gets the instruction.
      const r = await db
        .prepare(
          "INSERT OR IGNORE INTO changes(id,prompt,instruction,state,who,user,chat) VALUES(?,?,?,'queued',?,?,1)",
        )
        .bind(change, body.title, body.prompt, app.users[user]!.name, user)
        .run();
      if (!r.meta.changes)
        return fail(
          'Another change is in progress: publish or discard it first, or refine it.',
          409,
        );
      await insert(db, user, 'assistant', id, message({ change }));
      return Response.json({ id: change });
    }
    if (body.action === 'revise' || body.action === 'decide') {
      const current = await draft(db, user);
      if (!current || current.state !== 'preview')
        return fail(
          'There is no draft ready to ' +
            (body.action === 'revise' ? 'refine' : body.decision),
          409,
        );
      let revision: string | null = null;
      if (body.action === 'revise') {
        if (body.round) {
          if (!current.rounds.some((r) => r.n === body.round))
            return fail(`The draft has no round ${body.round}`);
          revision = `back:${body.round}`;
        } else if (body.prompt) revision = body.prompt;
        else return fail('A revision needs an instruction or a round');
      } else if (!body.decision) return fail('Publish or discard?');
      const state = next(
        current.state,
        body.action === 'revise'
          ? 'revise'
          : body.decision === 'publish'
            ? 'approve'
            : 'discard',
      )!;
      await db
        .prepare(
          "UPDATE changes SET state=?, revision=?, step=NULL WHERE id=? AND state='preview'",
        )
        .bind(state, revision, current.id)
        .run();
      await insert(db, user, 'assistant', id, message({ change: current.id }));
      if (state === 'discarded') await noteChange(db, current.id);
      return Response.json({ id: current.id, state });
    }
    // propose
    const op = body.op,
      table = body.table ?? '';
    if (!op || !body.values || !body.title)
      return fail('A proposal needs op, table, values and a title');
    try {
      const before = await checkProposal(
        db,
        user,
        table,
        op,
        body.id ?? null,
        body.values,
      );
      const action = crypto.randomUUID();
      await db
        .prepare(
          "INSERT INTO assistant_actions(id,user,turn,tbl,op,record,payload,before,title,state,at) VALUES(?,?,?,?,?,?,?,?,?,'proposed',?)",
        )
        .bind(
          action,
          user,
          id,
          table,
          op,
          op === 'update' ? body.id! : null,
          JSON.stringify(body.values),
          before && JSON.stringify(before),
          body.title,
          now(),
        )
        .run();
      await insert(db, user, 'assistant', id, message({ action }));
      return Response.json({ id: action });
    } catch (e) {
      return fail((e as Error).message, 403);
    }
  }

  /** The user's Confirm runs a proposal through the table API as them, after checking it again. */
  async function actionApi(
    db: D1Database,
    who: string,
    id: string,
    act: string,
  ) {
    const row = await db
      .prepare('SELECT * FROM assistant_actions WHERE id=?')
      .bind(id)
      .first<ActionRow>();
    if (!row || row.user !== who) return fail('Not your proposal', 403);
    if (row.state !== 'proposed')
      return fail('This proposal was already answered', 409);
    const settle = async (
      state: AssistantAction['state'],
      error: string | null,
      result: number | null,
      note: string[],
    ) => {
      const r = await db
        .prepare(
          "UPDATE assistant_actions SET state=?, error=?, result=? WHERE id=? AND state='proposed'",
        )
        .bind(state, error, result, id)
        .run();
      if (!r.meta.changes)
        return fail('This proposal was already answered', 409);
      await insert(db, who, 'assistant', row.turn ?? null, { bubbles: note });
      return Response.json({ id, state, error });
    };
    if (act === 'cancel')
      return settle('cancelled', null, null, ['Okay, nothing changed.']);
    if (act !== 'confirm') return fail('Confirm or cancel');
    const values = JSON.parse(row.payload) as Record<string, Bind>;
    try {
      const before = await checkProposal(
        db,
        who,
        row.tbl,
        row.op,
        row.record,
        values,
      );
      // Someone (or something) changed the record since the proposal: what the card showed is no longer true.
      const was = row.before
        ? (JSON.parse(row.before) as Record<string, Bind>)
        : null;
      if (was && before && Object.keys(was).some((k) => was[k] !== before[k]))
        throw Error('The record changed since I proposed this; ask me again');
      const path = row.op === 'update' ? `${row.tbl}/${row.record}` : row.tbl;
      const res = await tableApi(
        new Request(`http://texo.local/api/t/${path}`, {
          method: row.op === 'update' ? 'PATCH' : 'POST',
          headers: { 'X-User': who, 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        }),
        db,
        path,
      );
      const json = (await res.json()) as { error?: string; id?: number };
      if (!res.ok) throw Error(json.error ?? 'The change was refused');
      return settle('done', null, json.id ?? null, [`Done: ${row.title}.`]);
    } catch (e) {
      const error = (e as Error).message;
      return settle('failed', error, null, [`I could not do that: ${error}.`]);
    }
  }

  /**
   * After a chat change moved: a ready round (with its summary and next steps), or what happened when it ended.
   * `summary` and `next` come from the builder with `ready`.
   */
  async function noteChange(
    db: D1Database,
    changeId: string,
    ready?: { summary: string | null; next: string | null },
  ) {
    const row = await db
      .prepare('SELECT * FROM changes WHERE id=?')
      .bind(changeId)
      .first<ChangeRow & { revision: string | null }>();
    if (!row || !row.chat) return;
    const rounds = (
      await db
        .prepare('SELECT n FROM assistant_rounds WHERE change_id=?')
        .bind(changeId)
        .all<{ n: number }>()
    ).results;
    const back = /^back:(\d+)$/.exec(row.revision ?? '');
    if (ready) {
      const n = rounds.length + 1;
      const prompt =
        n === 1
          ? row.prompt
          : back
            ? `Back to round ${back[1]}`
            : (row.revision ?? '');
      await db.batch([
        db
          .prepare(
            'INSERT INTO assistant_rounds(change_id,n,prompt,summary,url,at) VALUES(?,?,?,?,?,?)',
          )
          .bind(changeId, n, prompt, ready.summary, row.url, now()),
        db
          .prepare('UPDATE changes SET revision=NULL WHERE id=?')
          .bind(changeId),
      ]);
      await insert(db, row.user, 'assistant', null, {
        bubbles: [
          `${ready.summary ?? (n === 1 ? 'Your change is ready.' : `Round ${n} is ready.`)} Flip **Current | New** below to compare.`,
        ],
        change: changeId,
        round: n,
        replies: draftReplies(ready.next),
      });
      return;
    }
    if (row.state === 'revising' && back) {
      await insert(db, row.user, 'assistant', null, {
        bubbles: [`Going back to round ${back[1]}.`],
        change: changeId,
      });
      return;
    }
    const note = changeNote(row.state, row.error, rounds.length);
    if (note)
      await insert(db, row.user, 'assistant', null, {
        ...note,
        change: changeId,
      });
  }

  /** A revision that failed: the last good round stays the draft. */
  async function noteRevisionFailed(
    db: D1Database,
    changeId: string,
    error: string,
  ) {
    const row = await db
      .prepare('SELECT user,chat FROM changes WHERE id=?')
      .bind(changeId)
      .first<{ user: string; chat: number }>();
    await db
      .prepare('UPDATE changes SET revision=NULL WHERE id=?')
      .bind(changeId)
      .run();
    if (!row?.chat) return;
    const n =
      (
        await db
          .prepare('SELECT max(n) AS n FROM assistant_rounds WHERE change_id=?')
          .bind(changeId)
          .first<{ n: number }>()
      )?.n ?? 1;
    await insert(db, row.user, 'assistant', null, {
      bubbles: [
        `I could not make that round: ${error}.`,
        `Round ${n} is still your draft.`,
      ],
      change: changeId,
      replies: draftReplies(null),
    });
  }

  async function handle(
    req: Request,
    db: D1Database,
    key: string,
    watcher: boolean,
  ): Promise<Response | null> {
    const who = req.headers.get('X-User');
    if (key === 'chat') {
      if (!isUser(app, who)) return fail('Pick a user', 401);
      if (req.method === 'GET')
        return Response.json(await conversation(db, who));
      const parsed = z
        .object({ text: z.string().trim().min(1).max(2000) })
        .safeParse(await req.json().catch(() => null));
      if (!parsed.success) return fail('Write a message');
      const turn = crypto.randomUUID();
      const r = await db
        .prepare(
          "INSERT OR IGNORE INTO assistant_turns(id,user,state,at) VALUES(?,?,'queued',?)",
        )
        .bind(turn, who, now())
        .run();
      if (!r.meta.changes)
        return fail('Your assistant is still answering', 409);
      // A message answers the open question.
      const open = await db
        .prepare(
          'SELECT n,body FROM assistant_messages WHERE user=? AND role=? ORDER BY n DESC LIMIT 1',
        )
        .bind(who, 'assistant')
        .first<{ n: number; body: string }>();
      const question = open && parseBody(open).question;
      if (open && question && question.answer === null)
        await db
          .prepare('UPDATE assistant_messages SET body=? WHERE n=?')
          .bind(
            JSON.stringify({
              ...parseBody(open),
              question: { ...question, answer: parsed.data.text },
            }),
            open.n,
          )
          .run();
      await insert(db, who, 'user', turn, { text: parsed.data.text });
      return Response.json({ turn });
    }
    if (key === 'turns/pending') {
      if (!watcher) return fail('Forbidden', 403);
      const turn = await db
        .prepare(
          "SELECT id,user FROM assistant_turns WHERE state='queued' ORDER BY at LIMIT 1",
        )
        .first<{ id: string; user: string }>();
      if (!turn) return Response.json(null);
      return Response.json({
        id: turn.id,
        user: turn.user,
        history: await history(db, turn.user),
        draft: await draft(db, turn.user),
      });
    }
    const turnKey = /^turns\/([0-9a-f-]{36})$/.exec(key);
    if (turnKey) {
      if (!watcher) return fail('Forbidden', 403);
      const parsed = TurnBody.safeParse(await req.json().catch(() => null));
      if (!parsed.success)
        return fail(
          'Bad turn action: ' +
            parsed.error.issues
              .map((i) => i.path.join('.') + ' ' + i.message)
              .join('; '),
        );
      return turnApi(db, turnKey[1]!, parsed.data);
    }
    const actionKey = /^actions\/([0-9a-f-]{36})$/.exec(key);
    if (actionKey) {
      if (!isUser(app, who)) return fail('Pick a user', 401);
      const parsed = z
        .object({ action: z.string() })
        .safeParse(await req.json().catch(() => null));
      if (!parsed.success) return fail('Confirm or cancel');
      return actionApi(db, who, actionKey[1]!, parsed.data.action);
    }
    return null;
  }

  return { handle, noteChange, noteRevisionFailed };
}
