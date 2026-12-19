// The assistant's server side, in the app's Worker: each user's conversation, the turns the watcher answers, and the
// record changes the assistant proposes. Every tool the watcher runs for a turn acts as the turn's own user, read
// from the turn row (never from the model's output): reads go through the table API in that user's scope (`mine`),
// and a proposed record change is checked for role, scope and fields, then waits for that user's Confirm.
//   GET  /api/chat                     the conversation (live changes and actions joined), the open turn and question
//   POST /api/chat {text}              a message (it answers the open question, if any); queues a turn
//   GET  /api/turns/pending            watcher: the oldest queued turn with its history and the user's draft
//   POST /api/turns/<id> {action,...}  watcher: claim, partial, say, query, change, revise, decide, propose, done, fail
//   POST /api/actions/<id> {action}    the user: confirm or cancel a proposed record change
// A reply streams: `partial` keeps the bubbles the model has written so far in one message row of the turn
// (`streaming`), polled by the page like any message, and the step's final post replaces that row in place. What the
// turn did (its thinking, each query) comes with `partial` as the turn's message `parts` and is kept in order with its
// messages, as a chat shows it: each message holds the steps that ran before its bubbles (`activity`, stamped with how
// long they took once it is posted), and steps after the last one wait on a reply still being written.
// What the model may see of the rows is the app's `assistant.dataToModel` (privacy.ts): the watcher gets each query's
// result, the history and the draft as `forModel` and `scrubText` make them, and only the user's own views (data,
// placeholders filled in) carry real values.
import type { D1Database } from '@cloudflare/workers-types';
import { z } from 'zod';
import {
  dataToModel,
  isUser,
  templateFields,
  type TexoAppConfig,
  type TexoScope,
} from './app';
import { outOfScope, where } from './api';
import {
  changeNote,
  changeStatus,
  draftReplies,
  failureOf,
  type AssistantAction,
  type AssistantActivity,
  type AssistantChange,
  type AssistantColumn,
  type AssistantData,
  type AssistantLink,
  type AssistantMessage,
  type AssistantPart,
  type AssistantQuestion,
  type AssistantReply,
  type ChangeState,
  type ChangeStep,
  type LoopStatus,
} from './assistant';
import type { DataConfig } from './data';
import { next } from './change.machine';
import {
  fillText,
  forModel,
  labelField,
  needsHandle,
  piiFields,
  placeholder,
  placeholderOf,
  placeholdersIn,
  scrubText,
  unseen,
  type GroupIds,
  type Mention,
  type Placeholder,
  type QueryResult,
} from './privacy';

type Bind = string | number | null;
type Row = Record<string, Bind>;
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
  /** The bubbles are still being written (`partial`). */
  streaming?: boolean;
  /**
   * The turn's steps that ran before these bubbles: when they started, once posted how long they took, and `from`,
   * where they start in the turn's steps (the watcher posts all of them; 0 when absent).
   */
  activity?: {
    parts: AssistantPart[];
    at: string;
    seconds?: number;
    from?: number;
  };
  /** The page a change's round made or changed (or the one it published). */
  link?: AssistantLink;
};
type ChangeRow = {
  id: string;
  state: ChangeState;
  prompt: string;
  error: string | null;
  user: string;
  url: string | null;
  step: ChangeStep | null;
  /** What the builder is doing right now, in plain words, while it makes a round. */
  activity: string | null;
  /** The page spec the builder is writing, as far as it has come, while it makes a round. */
  spec: string | null;
  /** What the builder did for the latest round: `Activity` JSON. */
  parts: string | null;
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
/** A read of the user's data, always in their scope (turn.ts `TurnQuery`). */
const Query = z.object({
  table: z.string(),
  kind: z.enum(['list', 'sum', 'row']).optional(),
  by: z.array(z.string()).max(3).optional(),
  id: z.number().int().positive().optional(),
  filters: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
  sort: z.string().max(200).optional(),
  limit: z.number().int().positive().max(100).optional(),
});
type Query = z.infer<typeof Query>;
const format = z.enum(['number', 'currency', 'percent', 'date', 'text']);
const Column = z.object({
  key: z.string().max(80),
  label: z.string().max(80),
  format: format.optional(),
});
/** A view of one query's rows for the reply: the Worker reads the query again as the turn's user and builds it. */
const Show = z.object({
  query: Query,
  kind: z.enum(['table', 'stat', 'bar', 'line']),
  columns: z.array(Column).max(6).optional(),
  x: z.string().optional(),
  field: z.string().optional(),
  label: z.string().max(80).optional(),
  format: format.optional(),
});
type Show = z.infer<typeof Show>;
const Message = z
  .object({
    bubbles: z.array(z.string().trim().min(1).max(1200)).max(6),
    show: Show,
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
/** One step of a run as a message part (`AssistantPart`), as the watcher posts it. */
const Part = z.union([
  z.object({
    type: z.literal('reasoning'),
    text: z.string().max(20000),
    state: z.enum(['streaming', 'done']),
  }),
  z.object({
    type: z.custom<`tool-${string}`>(
      (v) => typeof v === 'string' && /^tool-[a-z]+$/i.test(v),
    ),
    toolCallId: z.string().max(80),
    state: z.enum(['input-available', 'output-available', 'output-error']),
    title: z.string().max(300),
    input: z.unknown().optional(),
    output: z.string().max(300).optional(),
    errorText: z.string().max(4000).optional(),
  }),
]);
const Parts = z.array(Part).max(80);
/** A round of a change as the builder posts it (`changes.parts`): its steps, and once done how long it worked. */
export const Activity = z.object({
  parts: Parts,
  seconds: z.number().nonnegative().optional(),
});
const TurnBody = Query.partial().extend({
  action: z.enum([
    'claim',
    'partial',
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
  /** partial: the turn's steps so far. */
  parts: Parts.optional(),
  error: z.string().max(500).optional(),
  // query: the Query fields; propose: `table` and `id` (the record)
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
/** Stamps how long a message's steps took, once (when it is posted, or its turn ends). */
const stamp = (activity: NonNullable<Body['activity']>) => {
  activity.seconds ??= Math.round(
    (Date.now() - Date.parse(activity.at)) / 1000,
  );
};

/** The view a reply asked for, built from the real rows of its query; null when it names nothing that exists. */
function buildShow(
  show: Show,
  result: QueryResult | null,
): AssistantData | null {
  const rows = !result
    ? []
    : 'row' in result
      ? result.row
        ? [result.row]
        : []
      : result.rows;
  if (!rows.length) return null;
  const has = (key: string) => Object.hasOwn(rows[0]!, key);
  const columns = (show.columns ?? []).filter((c) => has(c.key)).slice(0, 6);
  const pick = (row: Row, cols: AssistantColumn[]) =>
    Object.fromEntries(cols.map((c) => [c.key, row[c.key] ?? null]));
  if (show.kind === 'stat') {
    if (!show.field || !has(show.field)) return null;
    return {
      kind: 'stat',
      label: show.label ?? show.field,
      value: rows[0]![show.field] ?? null,
      ...(show.format ? { format: show.format } : {}),
    };
  }
  if (show.kind === 'table') {
    if (!columns.length) return null;
    const total =
      result && 'rows' in result ? (result.total ?? rows.length) : rows.length;
    const shown = rows.slice(0, 20).map((r) => pick(r, columns));
    return {
      kind: 'table',
      columns,
      rows: shown,
      ...(total > shown.length ? { total } : {}),
    };
  }
  const x = show.x && has(show.x) ? show.x : null;
  const series = columns.filter(
    (c) => c.key !== x && typeof rows[0]![c.key] === 'number',
  );
  if (!x || !series.length) return null;
  const xColumn = show.columns?.find((c) => c.key === x) ?? {
    key: x,
    label: x,
  };
  return {
    kind: 'chart',
    type: show.kind,
    x: xColumn,
    series,
    rows: rows.slice(0, 24).map((r) => pick(r, [xColumn, ...series])),
  };
}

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
  const live = ['editing', 'revising'].includes(row.state);
  const making = live && row.activity;
  // A failed change, or a draft whose last round failed (it stays in preview with the error), says why once.
  const failure =
    row.error && ['failed', 'preview'].includes(row.state)
      ? failureOf(row.error)
      : null;
  const round = row.parts
    ? (JSON.parse(row.parts) as z.infer<typeof Activity>)
    : null;
  const status = !failure
    ? making || changeStatus(row.state, row.step)
    : row.state === 'preview'
      ? `I couldn't make round ${rounds.length + 1}: ${failure.text}. Round ${rounds.length} is still your draft.`
      : `${last === 'publishing' ? 'Publishing failed' : "I couldn't make that change"}: ${failure.text}.`;
  return {
    id: row.id,
    prompt: row.prompt,
    state: row.state,
    error: failure?.text ?? null,
    details: failure?.details ?? null,
    activity: round && {
      parts: round.parts,
      live,
      ...(round.seconds === undefined ? {} : { seconds: round.seconds }),
    },
    status,
    spec: (making && row.spec) || null,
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
  const mode = dataToModel(app);

  /** The turn's reply still being written, if any. */
  const streamingOf = (db: D1Database, turn: string) =>
    db
      .prepare(
        "SELECT n,body FROM assistant_messages WHERE turn=? AND role='assistant' AND json_extract(body,'$.streaming') = 1 ORDER BY n DESC LIMIT 1",
      )
      .bind(turn)
      .first<{ n: number; body: string }>();

  /**
   * Adds a message; an assistant message of a turn takes the place of that turn's reply being written (same `n`),
   * keeping the steps that row holds, stamped with how long they took once the message is posted.
   */
  async function insert(
    db: D1Database,
    user: string,
    role: string,
    turn: string | null,
    body: Body,
  ) {
    const open = role === 'assistant' && turn && (await streamingOf(db, turn));
    if (open) {
      const { activity } = parseBody(open);
      if (activity && !body.streaming) stamp(activity);
      await db
        .prepare('UPDATE assistant_messages SET at=?, body=? WHERE n=?')
        .bind(
          now(),
          JSON.stringify(activity ? { ...body, activity } : body),
          open.n,
        )
        .run();
    } else
      await db
        .prepare(
          'INSERT INTO assistant_messages(user,role,turn,at,body) VALUES(?,?,?,?,?)',
        )
        .bind(user, role, turn, now(), JSON.stringify(body))
        .run();
  }

  /**
   * Keeps a turn's steps so far (`parts`, all of them; none: as they are) in order with its messages: the newest
   * message holding steps keeps its share (all from its start while it is still being written), and steps after a
   * posted message go on the reply being written, else on a new empty one, so they show before any words. `done`
   * stamps how long the last steps took.
   */
  async function keepActivity(
    db: D1Database,
    user: string,
    turn: string,
    parts: AssistantPart[] | undefined,
    done = false,
  ) {
    // Model output like the bubbles: a thought cut off inside a placeholder waits for the rest (see `partial`).
    const clean = (list: AssistantPart[]) =>
      list.map((p) =>
        p.type === 'reasoning' && p.state === 'streaming'
          ? { ...p, text: p.text.replace(/«[^»]*$/, '') }
          : p,
      );
    const save = (n: number, body: Body) =>
      db
        .prepare('UPDATE assistant_messages SET body=? WHERE n=?')
        .bind(JSON.stringify(body), n)
        .run();
    const settle = (body: Body) => {
      if (!done || !body.activity) return;
      stamp(body.activity);
      // A turn that ends with steps on a reply still being written (it said nothing after them): the steps stay, the
      // words it streamed but never posted go with the other unposted bubbles. With no steps the row goes too.
      if (body.streaming && body.activity.parts.length) {
        delete body.streaming;
        body.bubbles = [];
      }
    };
    const holder = await db
      .prepare(
        "SELECT n,body FROM assistant_messages WHERE turn=? AND role='assistant' AND json_extract(body,'$.activity') IS NOT NULL ORDER BY n DESC LIMIT 1",
      )
      .bind(turn)
      .first<{ n: number; body: string }>();
    /** Where the steps after the holder's start; open-ended while it is still being written. */
    let end = 0;
    if (holder) {
      const body = parseBody(holder);
      const share = body.activity!;
      const from = share.from ?? 0;
      end = body.streaming ? Infinity : from + share.parts.length;
      if (parts) share.parts = clean(parts.slice(from, end));
      settle(body);
      await save(holder.n, body);
    }
    const rest = parts?.slice(end) ?? [];
    if (holder ? !rest.length : !parts) return;
    const open = await streamingOf(db, turn);
    const body: Body = open
      ? parseBody(open)
      : { bubbles: [], streaming: true };
    body.activity = { parts: clean(rest), at: now(), from: end };
    settle(body);
    if (open) await save(open.n, body);
    else
      await db
        .prepare(
          "INSERT INTO assistant_messages(user,role,turn,at,body) VALUES(?,'assistant',?,?,?)",
        )
        .bind(user, turn, now(), JSON.stringify(body))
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
    rows: Row[],
  ) {
    for (const field of by) {
      const f = data.tables[table]!.fields[field];
      if (f?.type !== 'ref' || !f.table) continue;
      const label = labelField(data, f.table);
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

  /** The row `id` of `table` (computed fields included) when `user` may see it (their scope), else null. */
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
      .prepare(`SELECT * FROM ${table}_view${w.sql}`)
      .bind(...w.binds)
      .first<Row>();
  }

  /** The values `list` stands for, of the rows `user` may see; a placeholder of any other row is left out. */
  async function valuesOf(db: D1Database, user: string, list: Placeholder[]) {
    const out = new Map<string, Bind>();
    // As on the table API: a role that cannot read sees no values.
    if (!can(user, 'read')) return out;
    const rows = new Map<string, Row | null>();
    for (const p of list) {
      const t = data.tables[p.table];
      if (
        out.has(p.text) ||
        !t ||
        !(
          Object.hasOwn(t.fields, p.field) ||
          Object.hasOwn(t.computed ?? {}, p.field)
        )
      )
        continue;
      const key = `${p.table}/${p.id}`;
      if (!rows.has(key))
        rows.set(key, await rowInScope(db, user, p.table, p.id));
      const row = rows.get(key);
      if (row) out.set(p.text, row[p.field] ?? null);
    }
    return out;
  }

  /** `value`, or the real value its placeholder stands for (a row `user` may see); throws for any other placeholder. */
  async function resolved(db: D1Database, user: string, value: Bind) {
    const p = placeholderOf(value);
    if (!p) return value;
    const found = (await valuesOf(db, user, [p])).get(p.text);
    if (found === undefined) throw Error(`${p.text} is not one of yours`);
    return found;
  }

  /** A query as `user` reads it, always in their scope; a placeholder as a filter value stands for its real value. */
  async function runQuery(
    db: D1Database,
    user: string,
    q: Query,
  ): Promise<QueryResult> {
    const { table } = q;
    if (!Object.hasOwn(data.tables, table))
      throw Error(`Unknown table ${table}`);
    if (mode !== 'full') {
      // Ranges, word search and sort would let the model work out a personal value it never sees; equality (with a
      // placeholder, say) and grouping stay.
      const pii = piiFields(data, table);
      const { fields } = data.tables[table]!;
      const firstDate = Object.keys(fields).find(
        (k) => fields[k]!.type === 'date',
      );
      const search = app.search?.find((s) => s.table === table);
      for (const key of Object.keys(q.filters ?? {})) {
        const range =
          /^(.+)_(from|to)$/.exec(key)?.[1] ??
          (key === 'from' || key === 'to' ? firstDate : undefined);
        if (range && pii.has(range))
          throw Error(`${range} is private: filter it by equality only`);
        if (
          key === 'q' &&
          search &&
          [search.title, search.description ?? '']
            .flatMap(templateFields)
            .some((f) => pii.has(f))
        )
          throw Error(`A word search of ${table} reads private fields`);
      }
      const sorted = (q.sort ?? '')
        .split(',')
        .map((s) => s.replace(/^-/, ''))
        .find((s) => pii.has(s));
      if (sorted) throw Error(`${sorted} is private: it cannot be sorted on`);
    }
    const params = new URLSearchParams({ mine: '1' });
    for (const [k, v] of Object.entries(q.filters ?? {})) {
      if (k === 'mine') continue;
      params.set(k, String(await resolved(db, user, v)));
    }
    if (q.sort) params.set('sort', q.sort);
    if (q.limit) params.set('limit', String(q.limit));
    if (q.kind === 'row') {
      if (!q.id) throw Error('A row read needs its id');
      return { row: await rowInScope(db, user, table, q.id) };
    }
    if (q.kind === 'sum') {
      const by = q.by ?? [];
      params.set('by', by.join(','));
      const rows = (await read(db, user, `${table}/sum`, params)) as Row[];
      return { rows: await labelRefs(db, table, by, rows) };
    }
    return (await read(db, user, table, params)) as QueryResult;
  }

  /** For a sum the model reads with placeholders for group values: a row id per value (the first, in their scope). */
  async function groupIds(db: D1Database, user: string, q: Query) {
    const ids: GroupIds = {};
    if (q.kind !== 'sum') return ids;
    for (const f of q.by ?? []) {
      if (!needsHandle(mode, data, q.table, f)) continue;
      const w = where(
        data,
        q.table,
        new URLSearchParams({ mine: '1' }),
        app.users[user]!.scope,
      );
      const found = await db
        .prepare(
          `SELECT ${f} AS v, MIN(id) AS id FROM ${q.table}${w.sql} GROUP BY ${f}`,
        )
        .bind(...w.binds)
        .all<{ v: Bind; id: number }>();
      ids[f] = new Map(found.results.map((r) => [r.v, r.id]));
    }
    return ids;
  }

  /**
   * The stored personal text values (`pii` text fields, 3 characters or more, any case) that `texts` mention, each
   * with what stands for it in model-bound text: its placeholder for a row in `scope`, else «private». None in `full`.
   */
  async function mentions(
    db: D1Database,
    scope: TexoScope,
    texts: string[],
  ): Promise<Mention[]> {
    const all = texts.join('\n');
    if (mode === 'full' || !all.trim()) return [];
    // SQLite's lower() folds ASCII only: values with other letters are all read and matched here, in any case.
    const lowered = all.toLowerCase();
    const nonAscii = /[^\p{ASCII}]/u.test(all) ? 1 : 0;
    const reads = Object.keys(data.tables).flatMap((table) => {
      const w = where(data, table, new URLSearchParams({ mine: '1' }), scope);
      return [...piiFields(data, table)]
        .filter((f) => data.tables[table]!.fields[f]?.type === 'text')
        .map((f) => ({
          table,
          f,
          stmt: db
            .prepare(
              `SELECT id, ${f} AS v, id IN (SELECT id FROM ${table}${w.sql}) AS mine FROM ${table} WHERE length(${f}) >= 3 AND (instr(lower(?), lower(${f})) > 0 OR (? AND ${f} GLOB '*[^ -~]*')) ORDER BY mine DESC, id`,
            )
            .bind(...w.binds, all, nonAscii),
        }));
    });
    if (!reads.length) return [];
    const results = await db.batch<{ id: number; v: string; mine: number }>(
      reads.map((r) => r.stmt),
    );
    const found = new Map<string, Mention>();
    reads.forEach(({ table, f }, i) => {
      for (const row of results[i]!.results) {
        const key = row.v.toLowerCase();
        if (!lowered.includes(key)) continue;
        const had = found.get(key);
        if (had && had.placeholder !== unseen) continue;
        found.set(key, {
          value: row.v,
          placeholder: row.mine ? placeholder(table, row.id, f) : unseen,
        });
      }
    });
    return [...found.values()];
  }

  /**
   * A change as the builder may read it: its prompt, instruction and revision with stored personal values replaced, as
   * the chat's history is (`mentions`). Unchanged in `full`.
   */
  async function forBuilder<
    J extends {
      user: string;
      prompt: string;
      instruction: string | null;
      revision: string | null;
    },
  >(db: D1Database, job: J | null): Promise<J | null> {
    if (!job || mode === 'full') return job;
    const found = await mentions(
      db,
      isUser(app, job.user) ? app.users[job.user]!.scope : {},
      [job.prompt, job.instruction ?? '', job.revision ?? ''],
    );
    return {
      ...job,
      prompt: scrubText(job.prompt, found),
      instruction: job.instruction && scrubText(job.instruction, found),
      revision: job.revision && scrubText(job.revision, found),
    };
  }

  /** The conversation as `user` reads it: each placeholder of a row they may see filled in with its value. */
  async function filled(
    db: D1Database,
    user: string,
    messages: AssistantMessage[],
  ): Promise<AssistantMessage[]> {
    const list = placeholdersIn(JSON.stringify(messages));
    if (!list.length) return messages;
    const values = await valuesOf(db, user, list);
    const plain = (s: string) => fillText(s, values);
    const md = (s: string) => fillText(s, values, true);
    const activity = (a: AssistantActivity): AssistantActivity => ({
      ...a,
      parts: a.parts.map((p) =>
        p.type === 'reasoning'
          ? { ...p, text: md(p.text) }
          : {
              ...p,
              title: plain(p.title),
              // A query's filters may name a record by its placeholder.
              ...(p.input === undefined
                ? {}
                : {
                    input: JSON.parse(JSON.stringify(p.input), (_, v) =>
                      typeof v === 'string' ? plain(v) : v,
                    ) as unknown,
                  }),
              ...(p.output === undefined ? {} : { output: plain(p.output) }),
              ...(p.errorText === undefined
                ? {}
                : { errorText: plain(p.errorText) }),
            },
      ),
    });
    return messages.map((m) => ({
      ...m,
      text: m.role === 'user' ? plain(m.text) : md(m.text),
      bubbles: m.bubbles.map(md),
      ...(m.activity ? { activity: activity(m.activity) } : {}),
      ...(m.question
        ? {
            question: {
              ...m.question,
              text: plain(m.question.text),
              options: m.question.options.map((o) => ({
                ...o,
                label: plain(o.label),
                ...(o.description ? { description: plain(o.description) } : {}),
              })),
              answer: m.question.answer && plain(m.question.answer),
            },
          }
        : {}),
      ...(m.action
        ? { action: { ...m.action, title: plain(m.action.title) } }
        : {}),
      ...(m.replies
        ? { replies: m.replies.map((r) => ({ ...r, label: plain(r.label) })) }
        : {}),
      ...(m.change
        ? {
            change: {
              ...m.change,
              prompt: plain(m.change.prompt),
              activity: m.change.activity && activity(m.change.activity),
              rounds: m.change.rounds.map((r) => ({
                ...r,
                prompt: plain(r.prompt),
                summary: plain(r.summary),
              })),
            },
          }
        : {}),
    }));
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
    // The table API checks the same on Confirm; the card never offers what it would refuse.
    const scope = await outOfScope(
      db,
      data,
      app.users[user]!,
      table,
      values,
      op === 'create',
    );
    if (scope) throw Error(scope);
    return before;
  }

  /**
   * The conversation as the page shows it (`fill`: placeholders filled in for the user), or as the model's history
   * starts from (as stored).
   */
  async function conversation(db: D1Database, user: string, fill = true) {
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
    const stored = rows.map((row, i): AssistantMessage => {
      const body = bodies[i]!;
      const bubbles = body.bubbles ?? [];
      return {
        id: String(row.n),
        role: row.role,
        text: row.role === 'user' ? (body.text ?? '') : bubbles.join('\n\n'),
        bubbles,
        at: row.at,
        ...(body.streaming ? { streaming: true } : {}),
        ...(body.activity
          ? {
              activity: {
                parts: body.activity.parts,
                // A turn is live until `done` stamps how long it worked.
                live: body.activity.seconds === undefined,
                ...(body.activity.seconds === undefined
                  ? {}
                  : { seconds: body.activity.seconds }),
              },
            }
          : {}),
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
        ...(body.link ? { link: body.link } : {}),
        ...(body.replies?.length ? { replies: body.replies } : {}),
      };
    });
    const messages = fill ? await filled(db, user, stored) : stored;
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
    const { messages } = await conversation(db, user, false);
    return messages
      .filter((m) => !m.streaming)
      .slice(-historySize)
      .map((m) => ({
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
    // A view the reply shows is read again here, as the user, from the query the model named.
    const show = body.message?.show;
    const view =
      show &&
      buildShow(show, await runQuery(db, user, show.query).catch(() => null));
    const message = (extra: Body = {}): Body => ({
      bubbles: body.message?.bubbles ?? [],
      ...(view ? { data: view } : {}),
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
      if (!r.meta.changes) return fail('Turn already claimed', 409);
      // The turn's reply shows at once as its live activity ("Thinking…"), before the first step.
      await keepActivity(db, user, id, []);
      return Response.json({ ok: true });
    }
    if (turn.state !== 'running') return fail('Turn is not running', 409);
    if (body.action === 'done' || body.action === 'fail') {
      await endTurn(
        db,
        id,
        user,
        body.action === 'done' ? 'done' : 'failed',
        body.error ?? null,
        body.action === 'fail'
          ? [
              `Sorry, I ran into a problem: ${body.error ?? 'unknown error'}.`,
              'Try asking again.',
            ]
          : undefined,
        body.parts,
      );
      return Response.json({ ok: true });
    }
    if (body.action === 'partial') {
      // Model output like the final bubbles: stored with its placeholders, filled in for the user on GET. One cut off
      // inside a placeholder (`«trucks_5.disp`) waits for the rest, so the user never sees a raw fragment.
      const bubbles = (body.message?.bubbles ?? [])
        .map((b) => b.replace(/«[^»]*$/, '').trimEnd())
        .filter(Boolean);
      if (body.parts) await keepActivity(db, user, id, body.parts);
      if (bubbles.length)
        await insert(db, user, 'assistant', id, { bubbles, streaming: true });
      return Response.json({ ok: true });
    }
    if (body.action === 'say') {
      await insert(db, user, 'assistant', id, message());
      return Response.json({ ok: true });
    }
    if (body.action === 'query') {
      // Read only, always in the user's own scope; the watcher (and the model) get what `dataToModel` allows of it.
      const q = Query.safeParse(body);
      if (!q.success) return fail('A query needs its table');
      try {
        const result = await runQuery(db, user, q.data);
        return Response.json(
          forModel(
            mode,
            data,
            q.data,
            result,
            await groupIds(db, user, q.data),
          ),
        );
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
          "UPDATE changes SET state=?, revision=?, step=NULL, activity=NULL, spec=NULL, parts=CASE WHEN ?='revising' THEN NULL ELSE parts END WHERE id=? AND state='preview'",
        )
        .bind(state, revision, state, current.id)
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
      // A placeholder the model copied stands for its real value: the card and the write use that.
      const values: Row = {};
      for (const [k, v] of Object.entries(body.values))
        values[k] = await resolved(db, user, v);
      const before = await checkProposal(
        db,
        user,
        table,
        op,
        body.id ?? null,
        values,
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
          JSON.stringify(values),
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
    ready?: {
      summary: string | null;
      next: string | null;
      /** The page the round made or changed, if any. */
      opens: { path: string; title: string } | null;
    },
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
        ...(ready.opens
          ? {
              link: {
                label: `Open ${ready.opens.title}`,
                to: ready.opens.path,
              },
            }
          : {}),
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
    const note = changeNote(row.state);
    if (!note) return;
    // Published: the page its last round made or changed goes with the note.
    const link =
      row.state === 'live'
        ? await db
            .prepare(
              "SELECT body FROM assistant_messages WHERE user=? AND json_extract(body,'$.change')=? AND json_extract(body,'$.link') IS NOT NULL ORDER BY n DESC LIMIT 1",
            )
            .bind(row.user, changeId)
            .first<{ body: string }>()
            .then((found) => found && parseBody(found).link)
        : null;
    await insert(db, row.user, 'assistant', null, {
      ...note,
      change: changeId,
      ...(link ? { link } : {}),
    });
  }

  /** A revision that failed: the last good round stays the draft. */
  async function noteRevisionFailed(db: D1Database, changeId: string) {
    const row = await db
      .prepare('SELECT user,chat FROM changes WHERE id=?')
      .bind(changeId)
      .first<{ user: string; chat: number }>();
    await db
      .prepare('UPDATE changes SET revision=NULL WHERE id=?')
      .bind(changeId)
      .run();
    if (!row?.chat) return;
    // Why it failed is on the card, once (its status and Details).
    await insert(db, row.user, 'assistant', null, {
      bubbles: ['Your draft is unchanged.'],
      change: changeId,
      replies: draftReplies(null),
    });
  }

  /**
   * Ends a turn (`bubbles`: said in its place; `parts`: its steps in the end, else as they are, stamped with how long
   * it worked). Bubbles a step streamed but never posted in the end go.
   */
  async function endTurn(
    db: D1Database,
    id: string,
    user: string,
    state: 'done' | 'failed',
    error: string | null,
    bubbles?: string[],
    parts?: AssistantPart[],
  ) {
    if (bubbles) await insert(db, user, 'assistant', id, { bubbles });
    await keepActivity(db, user, id, parts, true);
    await db.batch([
      db
        .prepare(
          "DELETE FROM assistant_messages WHERE turn=? AND role='assistant' AND json_extract(body,'$.streaming') = 1",
        )
        .bind(id),
      db
        .prepare('UPDATE assistant_turns SET state=?, error=? WHERE id=?')
        .bind(state, error, id),
    ]);
  }

  /** The change loop stopped: every open turn (queued, or cut off while running) fails, saying `reason`. */
  async function stopTurns(db: D1Database, reason: string) {
    const open = await db
      .prepare(
        "SELECT id,user FROM assistant_turns WHERE state IN ('queued','running')",
      )
      .all<{ id: string; user: string }>();
    for (const t of open.results)
      await endTurn(db, t.id, t.user, 'failed', reason, [reason]);
  }

  /** `loop`: the change loop's status where the stage supervises one (`texo dev`), else null. */
  async function handle(
    req: Request,
    db: D1Database,
    key: string,
    watcher: boolean,
    loop: LoopStatus | null,
  ): Promise<Response | null> {
    const who = req.headers.get('X-User');
    if (key === 'chat') {
      if (!isUser(app, who)) return fail('Pick a user', 401);
      if (req.method === 'GET')
        return Response.json({
          ...(await conversation(db, who)),
          loop: loop?.state === 'running' ? null : loop,
        });
      // Nothing would answer it.
      if (loop?.state === 'stopped') return fail(loop.reason, 503);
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
      // Model-bound: stored personal values the conversation or the draft mention are replaced (`mentions`).
      const said = await history(db, turn.user);
      const current = await draft(db, turn.user);
      const found = await mentions(db, app.users[turn.user]!.scope, [
        ...said.map((m) => m.text),
        ...(current
          ? [
              current.prompt,
              ...current.rounds.flatMap((r) => [r.prompt, r.summary]),
            ]
          : []),
      ]);
      const scrub = (text: string) => scrubText(text, found);
      return Response.json({
        id: turn.id,
        user: turn.user,
        history: said.map((m) => ({ ...m, text: scrub(m.text) })),
        draft: current && {
          ...current,
          prompt: scrub(current.prompt),
          rounds: current.rounds.map((r) => ({
            ...r,
            prompt: scrub(r.prompt),
            summary: scrub(r.summary),
          })),
        },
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

  return { handle, stopTurns, noteChange, noteRevisionFailed, forBuilder };
}
