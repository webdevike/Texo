// The Ask AI chat contract. The shell owns the frame (toggle, side panel, Esc, narrow-screen drawer) and the
// conversation; the chat itself is the app's Assistant page, a layer page like any other (base/Assistant.tsx, or
// users/<id>/Assistant.tsx for one user), which gets `AssistantProps`. Pages import these types from the app's API
// module. Browser-safe, no imports.

/** The layer page that renders the chat in the Ask AI panel. */
export const assistantPage = 'Assistant';

/**
 * Where a change stands (change.machine.ts): `queued` (waiting for the builder), `editing` (the agent edits the layer,
 * the build checks it), `preview` (ready to compare), `approved` and `publishing`, then `live`, `failed` or `discarded`.
 */
export type ChangeState =
  | 'queued'
  | 'editing'
  | 'preview'
  | 'approved'
  | 'publishing'
  | 'live'
  | 'failed'
  | 'discarded';

/** One line of the progress on a change, in the tense of its status (`TexoPlan` steps take it as is). */
export type AssistantStep = {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'done' | 'error';
  detail?: string;
};

/** The change a reply follows: its state, the error when it failed, and the steps so far. */
export type AssistantChange = {
  id: string;
  state: ChangeState;
  error: string | null;
  steps: AssistantStep[];
};

/** One turn. `user`: the ask as typed. `assistant`: what happened, as markdown (empty while the change is made). */
export type AssistantMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  change?: AssistantChange;
};

/** What the Assistant page gets. Everything else (data, `useMe()`) comes from the API module as on any page. */
export type AssistantProps = {
  /** The conversation, oldest first; it persists per user. */
  messages: AssistantMessage[];
  /** The change in progress (an ask, or a Restore or Team default from the header), null when none runs. */
  job: { id: string; state: ChangeState; error: string | null } | null;
  /** Short asks for an empty chat. */
  suggestions: string[];
  /** Sends an ask. Ignored while `job` is set: one change at a time. */
  send(text: string): void;
  /** Publishes the change in preview (`job.state === 'preview'`), like Publish in the compare bar. */
  publish(): void;
  /** Discards the change in preview, like Discard in the compare bar. */
  discard(): void;
};

const flow: ChangeState[] = [
  'queued',
  'editing',
  'preview',
  'approved',
  'publishing',
  'live',
];
type StepSpec = {
  id: string;
  runs: number;
  done: number;
  titles: Record<AssistantStep['status'], string>;
};
const specs: StepSpec[] = [
  {
    id: 'queue',
    runs: 0,
    done: 1,
    titles: {
      pending: 'Queue the change',
      running: 'Waiting for the builder',
      done: 'Picked up by the builder',
      error: 'Could not start',
    },
  },
  {
    id: 'make',
    runs: 1,
    done: 2,
    titles: {
      pending: 'Make and check the change',
      running: 'Making and checking the change',
      done: 'Made and checked the change',
      error: 'Could not make the change',
    },
  },
  {
    id: 'compare',
    runs: 2,
    done: 2,
    titles: {
      pending: 'Preview to compare',
      running: 'Preview to compare',
      done: 'Preview ready to compare',
      error: 'No preview',
    },
  },
  {
    id: 'publish',
    runs: 3,
    done: 5,
    titles: {
      pending: 'Publish',
      running: 'Publishing',
      done: 'Published',
      error: 'Could not publish',
    },
  },
];

/**
 * The steps of a change at `state`. `last` is the last state seen before it ended, so a failure lands on the step that
 * was running (making the change, or publishing it) and a discard closes the publish step.
 */
export function changeSteps(
  state: ChangeState,
  error: string | null,
  last: ChangeState = state,
): AssistantStep[] {
  // A change fails while it is published (approved, publishing) or else while it is made: the builder had picked it
  // up even when the shell never saw `editing` (a refusal can come before the next poll).
  const seen =
    state === 'failed'
      ? ['approved', 'publishing'].includes(last)
        ? last
        : 'editing'
      : state === 'discarded'
        ? last
        : state;
  const at = Math.max(0, flow.indexOf(seen));
  const steps = specs.map(({ id, runs, done, titles }): AssistantStep => {
    const status = at >= done ? 'done' : at >= runs ? 'running' : 'pending';
    return { id, title: titles[status], status };
  });
  if (state === 'discarded')
    return steps.map((s) =>
      s.id === 'publish'
        ? { ...s, title: 'Discarded; nothing was published', status: 'done' }
        : s,
    );
  if (state !== 'failed') return steps;
  return steps.map((s) =>
    s.status === 'running'
      ? {
          ...s,
          title: specs.find((p) => p.id === s.id)!.titles.error,
          status: 'error',
          detail: error ?? 'See the watcher log.',
        }
      : s,
  );
}

/** The assistant's words for a change at `state` ('' while it is being made). */
export function changeReply(
  prompt: string,
  state: ChangeState,
  error: string | null,
  last: ChangeState = state,
): string {
  const ask = `"${prompt.replace(/\s+/g, ' ').trim()}"`;
  if (state === 'preview')
    return `Your change is ready: ${ask}. Flip **Current | New** in the bar at the bottom to compare, then **Publish** or **Discard**.`;
  if (state === 'approved' || state === 'publishing')
    return 'Publishing your change.';
  if (state === 'live') return `Published: ${ask} is now part of your app.`;
  if (state === 'discarded') return 'Discarded. Your app is unchanged.';
  if (state === 'failed')
    return `${['approved', 'publishing'].includes(last) ? 'Publishing failed' : 'That change failed'}: ${error ?? 'see the watcher log'}. Your app is unchanged.`;
  return '';
}
