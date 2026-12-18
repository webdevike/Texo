import { test, expect } from 'bun:test';
import { next } from './change.machine';

test('only reviewed changes can reach production', () => {
  expect(next('queued', 'approve')).toBeNull();
  expect(next('editing', 'publish')).toBeNull();
  expect(next('preview', 'publish')).toBeNull();
  expect(next('discarded', 'approve')).toBeNull();
  let state: string = 'queued';
  for (const action of [
    'claim',
    'ready',
    'approve',
    'publish',
    'done',
  ] as const)
    state = next(state, action)!;
  expect(state).toBe('live');
});

test('accept skips the preview only for a request that has not started', () => {
  expect(next('queued', 'accept')).toBe('approved');
  for (const state of [
    'editing',
    'preview',
    'approved',
    'publishing',
    'failed',
  ])
    expect(next(state, 'accept')).toBeNull();
});
