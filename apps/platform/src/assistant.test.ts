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
  expect(view(changeSteps('queued', null))).toEqual([
    'plan:pending',
    'build:pending',
    'check:pending',
    'compare:pending',
    'publish:pending',
  ]);
  expect(view(changeSteps('editing', null, 'editing', 'building'))).toEqual([
    'plan:done',
    'build:running',
    'check:pending',
    'compare:pending',
    'publish:pending',
  ]);
  // The next round of a draft runs the same builder steps.
  expect(view(changeSteps('revising', null, 'revising', 'checking'))).toEqual([
    'plan:done',
    'build:done',
    'check:running',
    'compare:pending',
    'publish:pending',
  ]);
  expect(view(changeSteps('preview', null))).toEqual([
    'plan:done',
    'build:done',
    'check:done',
    'compare:done',
    'publish:pending',
  ]);
  expect(view(changeSteps('publishing', null))).toEqual([
    'plan:done',
    'build:done',
    'check:done',
    'compare:done',
    'publish:running',
  ]);
  expect(
    view(changeSteps('live', null)).every((s) => s.endsWith(':done')),
  ).toBe(true);
});

test('a failure lands on the step that was running, with the error', () => {
  const build = changeSteps(
    'failed',
    'Layer guard: import "lodash" is not allowed',
    'editing',
    'building',
  );
  expect(view(build)).toEqual([
    'plan:done',
    'build:error',
    'check:pending',
    'compare:pending',
    'publish:pending',
  ]);
  expect(build[1]!.detail).toBe('Layer guard: import "lodash" is not allowed');
  expect(changeStatus(build, 'failed')).toBe('Could not build it');

  const publish = changeSteps(
    'failed',
    'Deployment not visible on prod',
    'publishing',
  );
  expect(view(publish).at(-1)).toBe('publish:error');
  expect(changeNote('failed', 'Deployment not visible on prod', 1)).toEqual({
    bubbles: [
      'Publishing failed: Deployment not visible on prod.',
      'Your app is unchanged.',
    ],
  });
  expect(changeNote('failed', 'No change', 0)!.bubbles[0]).toBe(
    'I could not make that change: No change.',
  );

  // Never seen editing (refused before the next poll): it failed while being planned.
  expect(
    changeSteps('failed', null, 'queued').find((s) => s.status === 'error'),
  ).toMatchObject({ id: 'plan', detail: 'See the watcher log.' });
});

test('a discard closes the publish step; the status reads in one line', () => {
  expect(changeSteps('discarded', null, 'preview').at(-1)).toEqual({
    id: 'publish',
    title: 'Discarded; nothing was published',
    status: 'done',
  });
  expect(changeStatus(changeSteps('queued', null), 'queued')).toBe(
    'Waiting for the builder',
  );
  expect(
    changeStatus(
      changeSteps('editing', null, 'editing', 'planning'),
      'editing',
    ),
  ).toBe('Planning the change');
  expect(changeStatus(changeSteps('preview', null), 'preview')).toBe(
    'Ready to compare',
  );
  expect(changeNote('editing', null, 0)).toBeNull();
});
