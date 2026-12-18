import { setup, transition } from 'xstate';

// One change to a layer. A request (queued) is edited by the agent, previewed, approved by the user, then published.
// `accept` (watcher only) skips the preview for an admin's Promote whose page already works for every viewer:
// the admin's click is the approval, as with Restore, which starts at `approved`.
// A draft in preview can be refined over several rounds: `revise` (the user's next instruction, or a step back to an
// earlier round) queues it for the builder as `revising`; `ready` brings the new round to preview, and a revision that
// fails goes back to preview with the last good round still the draft.
const change = setup({
  types: {
    events: {} as {
      type:
        | 'claim'
        | 'accept'
        | 'revise'
        | 'ready'
        | 'approve'
        | 'discard'
        | 'publish'
        | 'done'
        | 'fail';
    },
  },
}).createMachine({
  id: 'change',
  initial: 'queued',
  states: {
    queued: { on: { claim: 'editing', accept: 'approved' } },
    editing: { on: { ready: 'preview', fail: 'failed' } },
    preview: {
      on: { approve: 'approved', discard: 'discarded', revise: 'revising' },
    },
    revising: { on: { ready: 'preview', fail: 'preview' } },
    approved: { on: { publish: 'publishing' } },
    publishing: { on: { done: 'live', fail: 'failed' } },
    live: { type: 'final' },
    failed: { type: 'final' },
    discarded: { type: 'final' },
  },
});
export type ChangeAction = Parameters<typeof change.transition>[1]['type'];
export function next(state: string, type: ChangeAction) {
  const [dest] = transition(change, change.resolveState({ value: state }), {
    type,
  });
  return dest.value === state ? null : (dest.value as string);
}
