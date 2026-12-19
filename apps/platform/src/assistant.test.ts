import { expect, test } from 'bun:test';
import {
  changeNote,
  changeStatus,
  changeSteps,
  type AssistantStep,
} from './assistant';

const view = (steps: AssistantStep[]) =>
  steps.map((s) => `${s.id}:${s.status}`);

test('the steps follow the change from the queue through the builder to live', () => {
  expect(view(changeSteps('queued'))).toEqual([
    'plan:pending',
    'build:pending',
    'check:pending',
    'compare:pending',
    'publish:pending',
  ]);
  expect(view(changeSteps('editing', 'editing', 'building'))).toEqual([
    'plan:done',
    'build:running',
    'check:pending',
    'compare:pending',
    'publish:pending',
  ]);
  // The next round of a draft runs the same builder steps.
  expect(view(changeSteps('revising', 'revising', 'checking'))).toEqual([
    'plan:done',
    'build:done',
    'check:running',
    'compare:pending',
    'publish:pending',
  ]);
  expect(view(changeSteps('preview'))).toEqual([
    'plan:done',
    'build:done',
    'check:done',
    'compare:done',
    'publish:pending',
  ]);
  expect(view(changeSteps('publishing'))).toEqual([
    'plan:done',
    'build:done',
    'check:done',
    'compare:done',
    'publish:running',
  ]);
  expect(view(changeSteps('live')).every((s) => s.endsWith(':done'))).toBe(
    true,
  );
});

test('a failure lands on the step that was running', () => {
  const build = changeSteps('failed', 'editing', 'building');
  expect(view(build)).toEqual([
    'plan:done',
    'build:error',
    'check:pending',
    'compare:pending',
    'publish:pending',
  ]);
  // Why it failed is the card's status (chat.ts), said once: no step repeats it.
  expect(build.every((s) => s.detail === undefined)).toBe(true);
  expect(changeStatus(build, 'failed')).toBe('Could not build it');

  const publish = changeSteps('failed', 'publishing');
  expect(view(publish).at(-1)).toBe('publish:error');
  // Why it failed is said once, on the card; the note only says the app did not change.
  expect(changeNote('failed')).toEqual({ bubbles: ['Your app is unchanged.'] });

  // Never seen editing (refused before the next poll): it failed while being planned.
  expect(
    changeSteps('failed', 'queued').find((s) => s.status === 'error')?.id,
  ).toBe('plan');
});

test('a discard closes the publish step; the status reads in one line', () => {
  expect(changeSteps('discarded', 'preview').at(-1)).toEqual({
    id: 'publish',
    title: 'Discarded; nothing was published',
    status: 'done',
  });
  expect(changeStatus(changeSteps('queued'), 'queued')).toBe(
    'Waiting for the builder',
  );
  expect(
    changeStatus(changeSteps('editing', 'editing', 'planning'), 'editing'),
  ).toBe('Planning the change');
  expect(changeStatus(changeSteps('preview'), 'preview')).toBe(
    'Ready to compare',
  );
  expect(changeNote('editing')).toBeNull();
});
