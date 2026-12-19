import { setup, transition } from 'xstate';

// Ask AI on a narrow screen: a bottom sheet over the page, after the Apple Maps sheet. `peek` is one bar (what the
// assistant is doing or its last reply, and Current | New with Publish while a draft is ready) and the page above it
// stays in use; `half` and `full` show the chat. A drag or the handle moves between them, a tap on the peek bar opens
// it to half and the keyboard opens it full. While a change runs, when its preview is ready and when the chat opens a
// page, it drops to peek on its own so the page shows. On a wide screen the same state only says whether the side
// panel is open (any state but `closed`).
export type SheetEvent =
  /** The Ask AI button, ⌘J or the palette. */
  | 'sheet.open'
  | 'sheet.close'
  /** A drag ends at a snap, or the handle's keys move to one. */
  | 'sheet.peek'
  | 'sheet.half'
  | 'sheet.full'
  /** A tap on the peek bar (not on one of its buttons). */
  | 'bar.tapped'
  /** The prompt took the focus: the keyboard is coming up. */
  | 'input.focused'
  /** A change started running (a new round, a publish), its preview is ready, or the chat opened a page. */
  | 'change.started'
  | 'change.ready'
  | 'page.opened';

const toPeek = {
  'change.started': 'peek',
  'change.ready': 'peek',
  'page.opened': 'peek',
} as const;

const sheet = setup({
  types: { events: {} as { type: SheetEvent } },
}).createMachine({
  id: 'sheet',
  initial: 'closed',
  states: {
    closed: { on: { 'sheet.open': 'half' } },
    peek: {
      on: {
        'sheet.open': 'half',
        'sheet.close': 'closed',
        'sheet.half': 'half',
        'sheet.full': 'full',
        'bar.tapped': 'half',
        'input.focused': 'full',
      },
    },
    half: {
      on: {
        'sheet.close': 'closed',
        'sheet.peek': 'peek',
        'sheet.full': 'full',
        'input.focused': 'full',
        ...toPeek,
      },
    },
    full: {
      on: {
        'sheet.close': 'closed',
        'sheet.peek': 'peek',
        'sheet.half': 'half',
        ...toPeek,
      },
    },
  },
});

export type SheetState = 'closed' | 'peek' | 'half' | 'full';
/** Where the sheet goes from `state` on `type` (itself when the event does not move it). */
export function nextSheet(state: SheetState, type: SheetEvent): SheetState {
  const [dest] = transition(sheet, sheet.resolveState({ value: state }), {
    type,
  });
  return dest.value as SheetState;
}

/** The height in px each open snap shows. */
export type SheetHeights = Record<Exclude<SheetState, 'closed'>, number>;
/** How far ahead a release coasts at its speed (ms): a flick carries the sheet past the nearest snap. */
const coast = 200;
/**
 * The snap a drag ends at: the one nearest to where the sheet would coast to from `shown` (px it shows at release),
 * at `velocity` (px/ms, up positive).
 */
export function snapAfterDrag(
  shown: number,
  velocity: number,
  heights: SheetHeights,
): Exclude<SheetState, 'closed'> {
  const at = shown + velocity * coast;
  return (Object.keys(heights) as (keyof SheetHeights)[]).reduce((best, s) =>
    Math.abs(heights[s] - at) < Math.abs(heights[best] - at) ? s : best,
  );
}
