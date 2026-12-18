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

test('a draft is refined over rounds and stays a draft until approved', () => {
  let state: string = 'queued';
  for (const action of ['claim', 'ready', 'revise', 'ready', 'revise'] as const)
    state = next(state, action)!;
  expect(state).toBe('revising');
  // Nothing about a draft being revised can be published or discarded until its round is ready.
  for (const action of ['approve', 'publish', 'discard', 'revise'] as const)
    expect(next('revising', action)).toBeNull();
  // A failed round leaves the last good round as the draft, still in preview.
  expect(next('revising', 'fail')).toBe('preview');
  expect(next('preview', 'approve')).toBe('approved');
  // Only a draft in preview can be revised.
  for (const s of ['queued', 'editing', 'approved', 'publishing', 'live'])
    expect(next(s, 'revise')).toBeNull();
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
