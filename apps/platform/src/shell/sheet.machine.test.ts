import { expect, test } from 'bun:test';
import {
  nextSheet,
  snapAfterDrag,
  type SheetEvent,
  type SheetState,
} from './sheet.machine';

const after = (from: SheetState, ...events: SheetEvent[]) =>
  events.reduce(nextSheet, from);

test('Ask AI opens to half; the peek bar opens to half on a tap, the keyboard opens it full', () => {
  expect(after('closed', 'sheet.open')).toBe('half');
  expect(after('peek', 'bar.tapped')).toBe('half');
  expect(after('peek', 'input.focused')).toBe('full');
  expect(after('half', 'input.focused')).toBe('full');
  // A tap only opens from peek; elsewhere the bar's tap does nothing.
  expect(after('half', 'bar.tapped')).toBe('half');
  expect(after('full', 'bar.tapped')).toBe('full');
  expect(after('full', 'sheet.half', 'sheet.peek', 'sheet.full')).toBe('full');
  for (const open of ['peek', 'half', 'full'] as const)
    expect(after(open, 'sheet.close')).toBe('closed');
});

test('a change drops the open sheet to peek while it runs and when its preview is ready, never opening a closed one', () => {
  for (const event of [
    'change.started',
    'change.ready',
    'page.opened',
  ] as const) {
    expect(after('half', event)).toBe('peek');
    expect(after('full', event)).toBe('peek');
    expect(after('peek', event)).toBe('peek');
    expect(after('closed', event)).toBe('closed');
  }
  // He opens it again to watch, and the preview being ready drops it once more.
  expect(
    after('half', 'change.started', 'bar.tapped', 'sheet.full', 'change.ready'),
  ).toBe('peek');
  // A closed sheet only opens on his ask, never by a snap.
  expect(after('closed', 'sheet.full', 'bar.tapped', 'input.focused')).toBe(
    'closed',
  );
});

test('a drag ends at the snap nearest to where it coasts', () => {
  const heights = { peek: 72, half: 422, full: 832 };
  // Released slowly: the nearest snap.
  expect(snapAfterDrag(300, 0, heights)).toBe('half');
  expect(snapAfterDrag(150, 0, heights)).toBe('peek');
  expect(snapAfterDrag(700, 0, heights)).toBe('full');
  // A flick carries it on: up from just above peek to half, down from near full to half, hard up to full.
  expect(snapAfterDrag(150, 1.5, heights)).toBe('half');
  expect(snapAfterDrag(700, -1.5, heights)).toBe('half');
  expect(snapAfterDrag(450, 3, heights)).toBe('full');
  expect(snapAfterDrag(450, -3, heights)).toBe('peek');
});
