import { expect, test } from 'bun:test';
import { changeNote, changeStatus } from './assistant';

test('the status reads where the change is in one line, the builder step while it is made', () => {
  expect(changeStatus('queued')).toBe('Waiting for the builder');
  expect(changeStatus('editing', 'building')).toBe('Building it');
  // The next round of a draft reads the same.
  expect(changeStatus('revising', 'checking')).toBe('Checking it');
  expect(changeStatus('editing')).toBe('Planning the change');
  expect(changeStatus('preview')).toBe('Ready to compare');
  expect(changeStatus('publishing')).toBe('Publishing');
});

test('the note says only what happened to the app; why it failed is on the card', () => {
  expect(changeNote('failed')).toEqual({ bubbles: ['Your app is unchanged.'] });
  expect(changeNote('editing')).toBeNull();
});
