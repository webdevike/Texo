// The Ask AI contract: each user's personal assistant. The shell owns the frame (toggle, side panel, Esc, narrow-screen
// drawer) and the conversation, which the Worker keeps per user (chat.ts); the watcher answers each turn (turn.ts). The
// chat itself is the app's Assistant page, a layer page like any other (base/Assistant.tsx, or users/<id>/Assistant.tsx
// for one user), which gets `AssistantProps`. Pages import these types from the app's API module. Browser-safe, no
// imports.

/** The layer page that renders the chat in the Ask AI panel. */
export const assistantPage = 'Assistant';

/**
 * Where a change stands (change.machine.ts): `queued` (waiting for the builder), `editing` (the agent edits the layer,
 * the build checks it), `preview` (a draft ready to compare), `revising` (the next round of the draft is being made),
 * `approved` and `publishing`, then `live`, `failed` or `discarded`.
 */
export type ChangeState =
  | 'queued'
  | 'editing'
  | 'preview'
  | 'revising'
  | 'approved'
  | 'publishing'
  | 'live'
  | 'failed'
  | 'discarded';

/** Where the builder is while it makes a round: the agent writes it, the build makes it, the stage serves it. */
export type ChangeStep = 'planning' | 'building' | 'checking';

/** One line of the progress on a change, in the tense of its status (`TexoPlan` steps take it as is). */
export type AssistantStep = {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'done' | 'error';
  detail?: string;
};

/** One round of a draft: what was asked, what the builder says it changed. Round 1 is the first ask. */
export type AssistantRound = { n: number; prompt: string; summary: string };

/** The change a message follows: its state, the error when it failed, the steps so far and the draft's rounds. */
export type AssistantChange = {
  id: string;
  /** What was asked for (the first round's instruction). */
  prompt: string;
  state: ChangeState;
  /**
   * Why it failed (or why the last round of a draft in preview failed), as one plain clause: "the Techs page used
   * code the app doesn't allow". `status` says it as a sentence.
   */
  error: string | null;
  /** The technical error behind `error`, for a Details disclosure only (no stack, no absolute paths). */
  details: string | null;
  steps: AssistantStep[];
  /** The step running now (one line for a compact card), or the state in words once it stopped. */
  status: string;
  /** The page spec the builder is writing, as far as it has come (a live preview for the card), while it runs. */
  spec: string | null;
  rounds: AssistantRound[];
};

/**
 * A change's stored error: one plain clause for the user, then the technical error for Details after a blank line
 * (`failureOf` reads it back). The watcher writes it; the Worker keeps it as `changes.error`.
 */
export const failureText = (text: string, details: string) =>
  details ? `${text}\n\n${details}` : text;
export function failureOf(error: string): {
  text: string;
  details: string | null;
} {
  const at = error.indexOf('\n\n');
  return at < 0
    ? { text: error, details: null }
    : { text: error.slice(0, at), details: error.slice(at + 2) };
}

/**
 * A tappable next step under the newest reply. `send` sends that text as if typed; `act` runs a platform action:
 * publish or discard the draft, `refine` puts the cursor in the input to say what to change.
 */
export type AssistantReply = {
  label: string;
  send?: string;
  act?: 'publish' | 'discard' | 'refine';
};

/** A clarifying question: tap an option or type another answer. `answer` is null while it is open. */
export type AssistantQuestion = {
  id: string;
  text: string;
  options: { label: string; description?: string }[];
  answer: string | null;
};

/** How a value reads: `currency` ($1,234.50), `number`, `percent` (0.25 -> 25%), `date` (Dec 14, 2026), `text`. */
export type AssistantFormat =
  | 'number'
  | 'currency'
  | 'percent'
  | 'date'
  | 'text';
export type AssistantColumn = {
  key: string;
  label: string;
  format?: AssistantFormat;
};
export type AssistantValue = string | number | null;

/** A small view of real rows the assistant read: a table, one number, or a bar or line chart over a column. */
export type AssistantData =
  | {
      kind: 'table';
      columns: AssistantColumn[];
      rows: Record<string, AssistantValue>[];
      /** How many rows matched when more than `rows` shows. */
      total?: number;
    }
  | {
      kind: 'stat';
      label: string;
      value: AssistantValue;
      format?: AssistantFormat;
    }
  | {
      kind: 'chart';
      type: 'bar' | 'line';
      /** The category or date column. */
      x: AssistantColumn;
      series: AssistantColumn[];
      rows: Record<string, AssistantValue>[];
    };

/**
 * A change to a record the assistant proposes. Nothing happens until the user confirms; the platform then checks their
 * role and scope again and refuses a record that changed since. `changes` is exactly what will be written.
 */
export type AssistantAction = {
  id: string;
  title: string;
  table: string;
  op: 'update' | 'create';
  /** The record's id (`update`), or the new record's once created. */
  record: number | null;
  changes: { field: string; from: AssistantValue; to: AssistantValue }[];
  state: 'proposed' | 'done' | 'cancelled' | 'failed';
  error: string | null;
};

/**
 * One message. `user`: what they typed (`text`). `assistant`: one or more short `bubbles` (`text` is them as one
 * markdown string) with what goes with them: a change it follows, a question, a data view, a proposed action, next
 * steps.
 */
export type AssistantMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  bubbles: string[];
  /** ISO time it was written. */
  at: string;
  /** The assistant is still writing these bubbles: they grow on each poll until the reply is done. */
  streaming?: boolean;
  change?: AssistantChange;
  /** The draft round this message reports (a ready round can be stepped back to). */
  round?: number;
  question?: AssistantQuestion;
  data?: AssistantData;
  action?: AssistantAction;
  replies?: AssistantReply[];
};

/**
 * Ask AI's change loop on a stage that supervises it (`texo dev`), as the Worker last heard: `paused` while a change
 * waits for a clean checkout (turns are still answered), `stopped` while no loop runs (open turns fail, new ones are
 * refused). `reason` says it to the user in plain words.
 */
export type LoopStatus =
  | { state: 'running' }
  | { state: 'paused' | 'stopped'; reason: string };

/** What the Assistant page gets. Everything else (data, `useMe()`) comes from the API module as on any page. */
export type AssistantProps = {
  /** The assistant's name ("Assistant" unless the app names it). */
  name: string;
  /** The conversation, oldest first; it persists per user on the server. */
  messages: AssistantMessage[];
  /** The assistant is working on a reply: show that it is typing. */
  thinking: boolean;
  /** The open clarifying question (also in its message), shown above the input until answered. */
  question: AssistantQuestion | null;
  /** The change in progress (an ask, or a Restore or Team default from the header), null when none runs. */
  job: { id: string; state: ChangeState; error: string | null } | null;
  /** Short asks for an empty chat. */
  suggestions: string[];
  /** Sends a message. Answers the open question when there is one. Ignored while `thinking`. */
  send(text: string): void;
  /** Runs a next step: sends its text or its action. */
  reply(reply: AssistantReply): void;
  /** Publishes the draft in preview (`job.state === 'preview'`), like Publish in the compare bar. */
  publish(): void;
  /** Discards the draft in preview, like Discard in the compare bar. */
  discard(): void;
  /** Makes an earlier round of the draft in preview the draft again. */
  back(round: number): void;
  /** Confirms or cancels a proposed record change. */
  confirm(action: string): void;
  cancel(action: string): void;
};

type StepSpec = {
  id: string;
  titles: Record<AssistantStep['status'], string>;
};
const specs: StepSpec[] = [
  {
    id: 'plan',
    titles: {
      pending: 'Plan the change',
      running: 'Planning the change',
      done: 'Planned the change',
      error: 'Could not make the change',
    },
  },
  {
    id: 'build',
    titles: {
      pending: 'Build it',
      running: 'Building it',
      done: 'Built it',
      error: 'Could not build it',
    },
  },
  {
    id: 'check',
    titles: {
      pending: 'Check it',
      running: 'Checking it',
      done: 'Checked it',
      error: 'It did not pass the checks',
    },
  },
  {
    id: 'compare',
    titles: {
      pending: 'Ready to compare',
      running: 'Ready to compare',
      done: 'Ready to compare',
      error: 'No preview',
    },
  },
  {
    id: 'publish',
    titles: {
      pending: 'Publish',
      running: 'Publishing',
      done: 'Published',
      error: 'Could not publish',
    },
  },
];
const stepIndex: Record<ChangeStep, number> = {
  planning: 0,
  building: 1,
  checking: 2,
};

/**
 * The steps of a change at `state` (`step`: where the builder is while it makes a round). `last` is the last state
 * seen before it ended, so a failure lands on the step that was running (making the change, or publishing it) and a
 * discard closes the publish step. Why it failed is the card's status, not a step's detail (said once).
 */
export function changeSteps(
  state: ChangeState,
  last: ChangeState = state,
  step: ChangeStep | null = null,
): AssistantStep[] {
  // A change fails while it is published (approved, publishing) or else while it is made: the builder had picked it
  // up even when nobody saw `editing` (a refusal can come before the next poll).
  const seen =
    state === 'failed'
      ? ['approved', 'publishing'].includes(last)
        ? last
        : 'editing'
      : state === 'discarded'
        ? last
        : state;
  // Steps before `done` are done; the one at `running` runs (none while queued or a draft waits for its review).
  const making = stepIndex[step ?? 'planning'];
  const [done, running] = (
    {
      queued: [0, -1],
      editing: [making, making],
      revising: [making, making],
      failed: [making, making],
      preview: [4, -1],
      discarded: [4, -1],
      approved: [4, 4],
      publishing: [4, 4],
      live: [5, -1],
    } satisfies Record<ChangeState, [number, number]>
  )[seen];
  const steps = specs.map(({ id, titles }, i): AssistantStep => {
    const status = i === running ? 'running' : i < done ? 'done' : 'pending';
    return { id, title: titles[status], status };
  });
  if (state === 'discarded')
    return steps.map((s) =>
      s.id === 'publish'
        ? { ...s, title: 'Discarded; nothing was published', status: 'done' }
        : s,
    );
  if (state !== 'failed') return steps;
  return steps.map((s, i) =>
    s.status === 'running'
      ? { ...s, title: specs[i]!.titles.error, status: 'error' }
      : s,
  );
}

/** A change's state in one line, for a compact card. */
export function changeStatus(steps: AssistantStep[], state: ChangeState) {
  if (state === 'queued') return 'Waiting for the builder';
  if (state === 'preview') return 'Ready to compare';
  if (state === 'live') return 'Published';
  if (state === 'discarded') return 'Discarded';
  const current = steps.find(
    (s) => s.status === 'error' || s.status === 'running',
  );
  return current?.title ?? 'Working';
}

/** What the assistant says when a change it started moves (none while it is being made). */
export function changeNote(
  state: ChangeState,
): { bubbles: string[]; replies?: AssistantReply[] } | null {
  if (state === 'live')
    return { bubbles: ['Published. It is part of your app now.'] };
  if (state === 'discarded')
    return { bubbles: ['Discarded. Your app is unchanged.'] };
  // Why it failed is on the change's card, once (its status and Details).
  if (state === 'failed') return { bubbles: ['Your app is unchanged.'] };
  return null;
}

/** The next steps under a ready round of a draft. */
export const draftReplies = (next: string | null): AssistantReply[] => [
  { label: 'Publish', act: 'publish' },
  { label: 'Keep refining', act: 'refine' },
  { label: 'Discard', act: 'discard' },
  ...(next ? [{ label: next, send: next }] : []),
];
