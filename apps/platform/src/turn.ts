// One turn of a user's assistant, run by the watcher (cwd = the app) with the same Claude path as changes: `claude -p`
// with no tools and a JSON schema, so the model only returns data. A turn is at most `maxSteps` model calls. Each call
// returns a step: short bubbles to say and at most one tool. The read tools (`query` the user's data, read a `page`)
// feed their result into the next call; every other tool ends the turn: start a draft `change`, `revise` it or step
// `back` to a round, `decide` publish or discard on the user's words, propose a record `action` (the user confirms it
// on a card), `ask` one clarifying question, or just answer. The Worker runs every tool as the turn's own user (chat.ts):
// reads in their scope, actions checked for role and scope. A step's bubbles stream to the Worker as the model writes
// them (`partial`, at most every `partialEvery` ms), and its final post replaces them. What the turn does goes with
// them as message `parts` (the reply's activity tree): each step's thinking summary as it streams, each query with
// its row count, each page it read.
// What the model reads of the rows is the app's `assistant.dataToModel` (privacy.ts): query results, the history and
// the draft come from the Worker already redacted, and a view the reply shows is built by the Worker from the query
// (never from values in this process).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dataToModel, type DataToModel, type TexoAppConfig } from './app';
import type {
  AssistantColumn,
  AssistantFormat,
  AssistantPart,
  AssistantReply,
} from './assistant';
import { claudeJson, partialJson } from './claude';
import type { DataConfig } from './data';
import type { Guard } from './guard';
import { pagesFile } from './pages';
import { piiFields } from './privacy';

/** A turn the Worker hands the watcher: whose it is, the conversation so far and their draft change, if any. */
export type PendingTurn = {
  id: string;
  user: string;
  history: { role: 'user' | 'assistant'; text: string }[];
  draft: {
    id: string;
    state: string;
    prompt: string;
    rounds: { n: number; prompt: string; summary: string }[];
  } | null;
};

/** A read of the user's data (always in their scope): a list, group totals, or one row by id. */
export type TurnQuery = {
  table: string;
  kind?: 'list' | 'sum' | 'row';
  by?: string[];
  id?: number;
  filters?: Record<string, string | number>;
  sort?: string;
  limit?: number;
};
/** What a step shows from a query's real rows (the Worker reads them): the model picks columns, never values. */
export type TurnShow = {
  /** The query's number in this turn (1 = the first). */
  query: number;
  kind: 'table' | 'stat' | 'bar' | 'line';
  columns?: AssistantColumn[];
  /** `bar`/`line`: the category or date column. */
  x?: string;
  /** `stat`: the field of the first row, its label and format. */
  field?: string;
  label?: string;
  format?: AssistantFormat;
};
/** One model call's answer. */
export type TurnStep = {
  say?: string[];
  query?: TurnQuery;
  page?: string;
  show?: TurnShow;
  change?: { title: string; instruction: string };
  revise?: string;
  back?: number;
  decide?: 'publish' | 'discard';
  action?: {
    op: 'update' | 'create';
    table: string;
    id?: number;
    values: Record<string, string | number | null>;
    title: string;
  };
  ask?: {
    question: string;
    options: { label: string; description?: string }[];
  };
  replies?: string[];
};
/**
 * The model: the turn's input in, one step out; `onPartial` gets the step so far while it is written, `onThinking` its
 * thinking summary so far.
 */
export type TurnModel = (
  input: string,
  onPartial?: (step: TurnStep) => void,
  onThinking?: (text: string) => void,
) => TurnStep | Promise<TurnStep>;

export const maxSteps = 4;
/** How often a step's bubbles go to the Worker while they stream, at most (ms). */
export const partialEvery = 150;

const format = {
  type: 'string',
  enum: ['number', 'currency', 'percent', 'date', 'text'],
};
const column = {
  type: 'object',
  additionalProperties: false,
  required: ['key', 'label'],
  properties: { key: { type: 'string' }, label: { type: 'string' }, format },
};
/** The JSON schema of a step, for `claude --json-schema`. */
export const stepSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['say'],
  properties: {
    say: { type: 'array', maxItems: 4, items: { type: 'string' } },
    query: {
      type: 'object',
      additionalProperties: false,
      required: ['table'],
      properties: {
        table: { type: 'string' },
        kind: { type: 'string', enum: ['list', 'sum', 'row'] },
        by: { type: 'array', maxItems: 3, items: { type: 'string' } },
        id: { type: 'integer' },
        filters: {
          type: 'object',
          additionalProperties: { type: ['string', 'number'] },
        },
        sort: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
      },
    },
    page: { type: 'string' },
    show: {
      type: 'object',
      additionalProperties: false,
      required: ['query', 'kind'],
      properties: {
        query: { type: 'integer', minimum: 1 },
        kind: { type: 'string', enum: ['table', 'stat', 'bar', 'line'] },
        columns: { type: 'array', maxItems: 6, items: column },
        x: { type: 'string' },
        field: { type: 'string' },
        label: { type: 'string' },
        format,
      },
    },
    change: {
      type: 'object',
      additionalProperties: false,
      required: ['title', 'instruction'],
      properties: {
        title: { type: 'string', maxLength: 80 },
        instruction: { type: 'string' },
      },
    },
    revise: { type: 'string' },
    back: { type: 'integer', minimum: 1 },
    decide: { type: 'string', enum: ['publish', 'discard'] },
    action: {
      type: 'object',
      additionalProperties: false,
      required: ['op', 'table', 'values', 'title'],
      properties: {
        op: { type: 'string', enum: ['update', 'create'] },
        table: { type: 'string' },
        id: { type: 'integer' },
        values: {
          type: 'object',
          additionalProperties: { type: ['string', 'number', 'null'] },
        },
        title: { type: 'string' },
      },
    },
    ask: {
      type: 'object',
      additionalProperties: false,
      required: ['question', 'options'],
      properties: {
        question: { type: 'string' },
        options: {
          type: 'array',
          minItems: 2,
          maxItems: 4,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['label'],
            properties: {
              label: { type: 'string' },
              description: { type: 'string' },
            },
          },
        },
      },
    },
    replies: { type: 'array', maxItems: 4, items: { type: 'string' } },
  },
};

/** Claude as for changes (claude.ts): one step as data, streamed. */
export const claudeTurn: TurnModel = async (input, onPartial, onThinking) =>
  (await claudeJson(input, stepSchema, {
    timeout: 180000,
    onThinking,
    onPartial:
      onPartial &&
      ((json) => {
        const step = partialJson(json);
        if (step && typeof step === 'object') onPartial(step as TurnStep);
      }),
  })) as TurnStep;

/** How the model must write and what each tool does: the same for every app. */
const rules = `How you write (this is a chat, not a document):
- Short plain sentences, friendly and capable. Lead with the answer. Each bubble in \`say\` is one or two sentences;
  use 1 to 3 bubbles. No headings, no bullet walls, no tables in text (use \`show\`), no em dashes. Bold a key number
  with **...** at most once per bubble.
- Never invent numbers or records: read them with \`query\` first, and only state what the results say.
- Ask before guessing: when the request could mean clearly different things that change the result (which page, which
  measure, which period, which record), use \`ask\` with one short question and 2 to 4 options in the user's words,
  instead of acting. When a sensible default exists, use it and say which.
- \`replies\`: 0 to 4 next steps the user may tap, each at most 24 characters, only answers your message makes
  sensible. None when you \`ask\`.

Each step returns one JSON object: \`say\` plus at most ONE of these tools.
Read tools (their result comes back to you in the next step; \`say\` can be a short "let me check" or empty):
- \`query\`: read the user's data, always limited to their scope. {table, kind: "list" (default) | "sum" | "row",
  filters: {field: value, <date field>_from / _to: "YYYY-MM-DD"}, sort: "-field,other", limit, by: [fields] (sum:
  one row per group with count and the totals of every number and computed field; a group by a reference field
  also has \`<field>_label\`, the referenced row's name: show that, not the id), id (row)}.
- \`page\`: read one of the user's pages (its file name, e.g. "Overview", or "Assistant" for this chat) to explain
  what it shows and how a number is computed.
Final tools (the turn ends):
- answer: just \`say\`, optionally \`show\` a small view of one query's rows: {query: n (1 = this turn's first query),
  kind: "table" (columns: [{key, label, format}], up to 6) | "stat" (field, label, format: one value of the first row)
  | "bar" | "line" (x: the category or date key, columns: the series)}. format: number, currency, percent, date, text.
- \`change\`: change their app (pages, layout, columns, charts, theme, new pages with URLs, this chat's look):
  {title: what it is in a few words they would use ("Overpaid per truck chart on Overview"), instruction: one
  precise instruction for the builder in plain words: what they asked and the facts it needs (which page, where on
  it, which data and period), no code details (hooks, filters like mine, file names) and nothing they did not ask
  for}. It builds a draft they compare (Current | New) and publish;
  their app does not change until they publish. Only one change at a time.
- \`revise\`: when their draft is ready (state preview) and they want it different: the refinement, as an
  instruction. \`back\`: make an earlier round (its number) the draft again.
- \`decide\`: "publish" or "discard" their draft in preview, only when they clearly said so.
- \`action\`: change a record for them: {op: "update" (id required, read it first) | "create", table, values: only
  the fields that change, title: what will happen in a few words, e.g. "Set truck T-12's dispatcher to Lee"}.
  Nothing happens until they confirm on the card, so never say it is done.
- \`ask\`: {question, options: [{label, description?}]} (see above).
Never change anything they did not ask for. Things only an admin can do (the team default) are in the app's header,
not yours.`;

/** What the model is told about the row data it may see (`dataToModel`). */
const privacy: Record<DataToModel, string> = {
  full: '',
  redacted: `Privacy: you never see personal values (the fields marked "private" below). In results and in the
conversation each one is a placeholder like «customers_17.name» (the name field of customers row 17), or «private» for a
record outside their scope; sums leave out totals of private numbers. The user sees the real value wherever you write a
placeholder, so copy placeholders exactly as given into \`say\`, query filters or \`action\` values; never guess the
value behind one. Private fields filter by equality only (no _from/_to, q or sort on them); group by them freely.
In \`change\` titles and instructions name records by table and id ("customer 17"), not placeholders.`,
  aggregates: `Privacy: you never see row values. A query gives you row ids, counts, and sums and averages of numeric
fields that are not private (a \`list\`: {rows, total, ids, sum, average}; a \`row\`: its id; a \`sum\`: each group's
count and totals, its group value a placeholder like «invoices_12.region», enum values and referenced ids as they
are). The user sees the real values: \`show\` them the rows (a table, stat or chart is built from the real rows), and
copy placeholders exactly as given into \`say\`, query filters or \`action\` values; never guess the value behind one.
Private fields filter by equality only (no _from/_to, q or sort on them); group by them freely.
In \`change\` titles and instructions name records by table and id ("customer 17"), not placeholders.`,
};

const permissionsOf = (data: DataConfig, role: string) =>
  (data.roles[role] ?? []).join(', ') || 'nothing';

/** The data model in a few lines per table, as the model reads it (personal fields marked unless `full`). */
function dataModel(data: DataConfig, mode: DataToModel) {
  return Object.entries(data.tables)
    .map(([name, t]) => {
      const pii = mode === 'full' ? new Set() : piiFields(data, name);
      const fields = Object.entries(t.fields).map(
        ([k, f]) =>
          `${k} (${f.type}${f.type === 'enum' ? ': ' + f.values!.join('|') : ''}${f.type === 'ref' ? ' -> ' + f.table : ''}${pii.has(k) ? ', private' : ''})`,
      );
      const computed = Object.entries(t.computed ?? {}).map(
        ([k, sql]) => `${k}${pii.has(k) ? ' (private)' : ''} = ${sql}`,
      );
      return `- ${name}: id, ${fields.join(', ')}${computed.length ? `\n  computed: ${computed.join('; ')}` : ''}`;
    })
    .join('\n');
}

/** Next steps the model offered, as taps that send their text. */
const repliesOf = (replies: string[] | undefined): AssistantReply[] =>
  [...new Set((replies ?? []).map((r) => r.replace(/\s+/g, ' ').trim()))]
    .filter((r) => r.length > 0 && r.length <= 24)
    .slice(0, 4)
    .map((label) => ({ label, send: label }));

const bubblesOf = (say: string[] | undefined) =>
  (say ?? [])
    .map((b) => b.trim())
    .filter(Boolean)
    .slice(0, 4)
    .map((b) => b.slice(0, 1200));

export type TurnContext = {
  app: TexoAppConfig;
  data: DataConfig;
  guard: Guard;
  model: TurnModel;
  /** POSTs to the Worker's `/api/<path>`; throws the Worker's error message. */
  post(path: string, body: object): Promise<unknown>;
  /** Called with each model input before the call. */
  onInput(input: string): void;
  /** Today, YYYY-MM-DD (tests pin it). */
  today?: string;
};

/** The error a tool call came back with, in the Worker's words. */
const reason = (e: unknown) => {
  const text = e instanceof Error ? e.message : String(e);
  try {
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === 'object' && 'error' in parsed)
      return String(parsed.error);
  } catch {
    // plain text
  }
  return text;
};

/** The model's input for one step: who it serves, the app, the conversation, this turn's tool results. */
function turnInput(
  ctx: TurnContext,
  turn: PendingTurn,
  results: string[],
  last: boolean,
) {
  const { app, data, guard } = ctx;
  const mode = dataToModel(app);
  const me = app.users[turn.user]!;
  const name = app.assistant?.name ?? 'Assistant';
  const pages = guard
    .pages(turn.user)
    .map((p) => ({ path: p.path, title: p.title, file: p.file }));
  const notes = existsSync('base/CONTEXT.md')
    ? readFileSync('base/CONTEXT.md', 'utf8')
    : '';
  const draft = turn.draft
    ? `${JSON.stringify(turn.draft)} (preview = ready to compare and refine; queued, editing, revising = being built; approved, publishing = being published)`
    : 'none';
  return [
    `You are ${name}, ${me.name}'s personal assistant in ${app.title} (${app.description}).`,
    app.assistant?.voice ? `Your voice: ${app.assistant.voice}` : '',
    `Today is ${ctx.today ?? new Date().toISOString().slice(0, 10)}.`,
    `You serve ${me.name} (${me.title}), role ${me.role}: may ${permissionsOf(data, me.role)}. Their data is "${me.scopeLabel}"; every read and change is limited to it.`,
    '',
    rules,
    privacy[mode] ? '\n' + privacy[mode] : '',
    '',
    `The data (tables, fields; computed fields are SQL):\n${dataModel(data, mode)}`,
    data.constants ? `Constants: ${JSON.stringify(data.constants)}` : '',
    `Their pages (${pagesFile}): ${JSON.stringify(pages)}`,
    notes ? `--- About this app (base/CONTEXT.md)\n${notes}` : '',
    `--- Their draft change: ${draft}`,
    '--- The conversation (oldest first; the last message is the one to answer)',
    ...turn.history.map(
      (m) => `${m.role === 'user' ? me.name : name}: ${m.text}`,
    ),
    results.length
      ? '--- This turn so far (your tool results)\n' + results.join('\n')
      : '',
    '---',
    last
      ? 'This is your last step: answer now with what you have (no query or page).'
      : 'Return the next step as JSON.',
  ]
    .filter((line) => line !== '')
    .join('\n');
}

/**
 * A page's source for `page`: one of the user's pages (their own file, else the team default's; a page spec before a
 * .tsx) with the user's slot specs on it, or this chat.
 */
function pageSource(guard: Guard, user: string, name: string) {
  const file =
    guard
      .pages(user)
      .find((p) => p.file === name || p.path === name || p.title === name)
      ?.file ?? (name === 'Assistant' ? name : null);
  if (!file) return `No page "${name}"`;
  const dir = guard.layerDir(user);
  const path =
    [`${dir}/${file}.spec`, `${dir}/${file}.tsx`, `base/${file}.spec`].find(
      existsSync,
    ) ?? `base/${file}.tsx`;
  const slots = [dir, 'base'].flatMap((d) =>
    existsSync(d)
      ? readdirSync(d)
          .filter((f) => f.startsWith(file + '.') && f.endsWith('.spec'))
          .map((f) => `\n${d}/${f}:\n${readFileSync(`${d}/${f}`, 'utf8')}`)
      : [],
  );
  return `${path}:\n${readFileSync(path, 'utf8').slice(0, 12000)}${slots.join('').slice(0, 6000)}`;
}

/**
 * What a turn shows while it works: the current step's bubbles as the model writes them and the turn's steps
 * (`parts`), posted as `partial` at most every `partialEvery` ms, one post at a time and in order, each with only what
 * changed. `settle` (a step's end) drops the step's bubbles not sent yet, sends the steps and waits for the posts, so
 * the step's final post always lands last. A partial that fails is only logged: the final post carries the whole text.
 */
function partials(
  post: (body: {
    message?: { bubbles: string[] };
    parts?: AssistantPart[];
  }) => Promise<unknown>,
) {
  let bubbles = '[]',
    parts = '[]',
    sent = { bubbles, parts },
    at = 0,
    timer: ReturnType<typeof setTimeout> | undefined,
    chain: Promise<unknown> = Promise.resolve();
  const send = () => {
    clearTimeout(timer);
    timer = undefined;
    if (bubbles === sent.bubbles && parts === sent.parts) return;
    const body = {
      ...(bubbles === sent.bubbles
        ? {}
        : { message: { bubbles: JSON.parse(bubbles) as string[] } }),
      ...(parts === sent.parts
        ? {}
        : { parts: JSON.parse(parts) as AssistantPart[] }),
    };
    sent = { bubbles, parts };
    at = Date.now();
    chain = chain.then(() =>
      post(body).catch((e: unknown) =>
        console.error('Streaming a reply failed:', reason(e)),
      ),
    );
  };
  const schedule = () => {
    timer ??= setTimeout(send, Math.max(0, at + partialEvery - Date.now()));
  };
  return {
    /** A new step: its bubbles start empty. */
    step() {
      bubbles = sent.bubbles = '[]';
    },
    bubbles(next: string[]) {
      bubbles = JSON.stringify(next);
      schedule();
    },
    parts(next: AssistantPart[]) {
      parts = JSON.stringify(next);
      schedule();
    },
    async settle() {
      sent.bubbles = bubbles;
      send();
      await chain;
    },
  };
}

/** A query in one line for the user: "fillups: totals by truck, date from 2026-12-01". */
function queryTitle(q: TurnQuery) {
  const what =
    q.kind === 'row'
      ? `row ${q.id ?? ''}`.trim()
      : q.kind === 'sum'
        ? `totals${q.by?.length ? ' by ' + q.by.join(', ') : ''}`
        : 'list';
  return [
    `${q.table}: ${what}`,
    ...Object.entries(q.filters ?? {}).map(
      ([k, v]) => `${k.replace(/_/g, ' ')} ${v}`,
    ),
    q.sort ? `sorted by ${q.sort}` : '',
    q.limit ? `first ${q.limit}` : '',
  ]
    .filter(Boolean)
    .join(', ')
    .slice(0, 300);
}

/** How many rows a query result (as the Worker gave it to the model) holds: "42 rows", "1 row". */
function rowsOf(result: unknown) {
  if (!result || typeof result !== 'object') return '';
  if ('row' in result) return result.row ? '1 row' : 'no row';
  const n =
    'total' in result && typeof result.total === 'number'
      ? result.total
      : 'rows' in result && Array.isArray(result.rows)
        ? result.rows.length
        : 'rows' in result && typeof result.rows === 'number'
          ? result.rows
          : null;
  return n === null ? '' : `${n} row${n === 1 ? '' : 's'}`;
}

/** Runs one turn to its end: claims it, calls the model up to `maxSteps` times, posts every bubble, closes it. */
export async function runTurn(ctx: TurnContext, turn: PendingTurn) {
  const key = 'turns/' + turn.id;
  await ctx.post(key, { action: 'claim' });
  const results: string[] = [];
  /** This turn's queries: `show` names one by its number, and the Worker reads it again for the view. */
  const queries: TurnQuery[] = [];
  /** What the turn did so far, for its activity tree. */
  const parts: AssistantPart[] = [];
  const stream = partials((body) =>
    ctx.post(key, { action: 'partial', ...body }),
  );
  /** Adds a step (or sends it again once changed) to the activity tree. */
  const did = (part?: AssistantPart) => {
    if (part) parts.push(part);
    stream.parts(parts);
  };
  try {
    for (let step = 1; step <= maxSteps; step++) {
      const last = step === maxSteps;
      const input = turnInput(ctx, turn, results, last);
      ctx.onInput(input);
      stream.step();
      let s: TurnStep;
      let thought: Extract<AssistantPart, { type: 'reasoning' }> | undefined;
      try {
        s = await ctx.model(
          input,
          (partial) => stream.bubbles(bubblesOf(partial.say)),
          (text) => {
            if (!text.trim()) return;
            if (thought) thought.text = text;
            else
              parts.push(
                (thought = { type: 'reasoning', text, state: 'streaming' }),
              );
            did();
          },
        );
      } finally {
        if (thought) {
          thought.state = 'done';
          did();
        }
        await stream.settle();
      }
      const bubbles = bubblesOf(s.say);
      if (!last && (s.query || s.page)) {
        if (bubbles.length)
          await ctx.post(key, { action: 'say', message: { bubbles } });
        if (s.query) {
          const call: AssistantPart = {
            type: 'tool-query',
            toolCallId: `query-${queries.length + 1}`,
            state: 'input-available',
            title: queryTitle(s.query),
            input: s.query,
          };
          did(call);
          let result: unknown;
          try {
            result = await ctx.post(key, { action: 'query', ...s.query });
            Object.assign(call, {
              state: 'output-available',
              output: rowsOf(result),
            });
          } catch (e) {
            result = { error: reason(e) };
            Object.assign(call, {
              state: 'output-error',
              errorText: reason(e).slice(0, 500),
            });
          }
          did();
          queries.push(s.query);
          results.push(
            `[query ${queries.length}] ${JSON.stringify(s.query)} -> ${JSON.stringify(result).slice(0, 8000)}`,
          );
        } else {
          const source = pageSource(ctx.guard, turn.user, s.page!);
          const found = !source.startsWith('No page');
          did({
            type: 'tool-read',
            toolCallId: `page-${step}`,
            state: found ? 'output-available' : 'output-error',
            title: s.page === 'Assistant' ? 'this chat' : `the ${s.page} page`,
            ...(found
              ? { output: `${source.split('\n').length} lines` }
              : { errorText: source }),
          });
          results.push(`[page ${s.page}] ${source}`);
        }
        continue;
      }
      const query = s.show && queries[s.show.query - 1];
      const message = {
        bubbles: bubbles.length ? bubbles : s.ask ? [] : ['Done.'],
        ...(query ? { show: { ...s.show, query } } : {}),
        ...(s.ask
          ? {
              question: {
                text: s.ask.question,
                options: s.ask.options.slice(0, 4),
              },
            }
          : { replies: repliesOf(s.replies) }),
      };
      const tool = s.change
        ? {
            action: 'change',
            title: s.change.title.slice(0, 80),
            prompt: s.change.instruction,
          }
        : s.revise
          ? { action: 'revise', prompt: s.revise }
          : s.back
            ? { action: 'revise', round: s.back }
            : s.decide
              ? { action: 'decide', decision: s.decide }
              : s.action
                ? { action: 'propose', ...s.action }
                : { action: 'say' };
      try {
        await ctx.post(key, { ...tool, message });
      } catch (e) {
        // Refused (another change runs, no permission, outside their scope): the model explains it next step.
        if (last) {
          await ctx.post(key, {
            action: 'say',
            message: { bubbles: [`I could not do that: ${reason(e)}.`] },
          });
          break;
        }
        if (bubbles.length)
          await ctx.post(key, { action: 'say', message: { bubbles } });
        results.push(
          `[${tool.action} refused] ${reason(e)}. Tell the user plainly, and what they can do instead.`,
        );
        continue;
      }
      break;
    }
    await stream.settle();
    await ctx.post(key, { action: 'done', parts });
  } catch (e) {
    await stream.settle();
    await ctx.post(key, {
      action: 'fail',
      error: reason(e).slice(0, 300),
      parts,
    });
    throw e;
  }
}
