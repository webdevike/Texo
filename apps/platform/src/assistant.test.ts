import { expect, test } from 'bun:test';
import { changeReply, changeSteps, type AssistantStep } from './assistant';

const view = (steps: AssistantStep[]) =>
  steps.map((s) => `${s.id}:${s.status}`);

test('the steps follow the change from the queue to live', () => {
  expect(view(changeSteps('queued', null))).toEqual([
    'queue:running',
    'make:pending',
    'compare:pending',
    'publish:pending',
  ]);
  expect(view(changeSteps('editing', null))).toEqual([
    'queue:done',
    'make:running',
    'compare:pending',
    'publish:pending',
  ]);
  expect(view(changeSteps('preview', null))).toEqual([
    'queue:done',
    'make:done',
    'compare:done',
    'publish:pending',
  ]);
  expect(view(changeSteps('publishing', null))).toEqual([
    'queue:done',
    'make:done',
    'compare:done',
    'publish:running',
  ]);
  expect(view(changeSteps('live', null))).toEqual([
    'queue:done',
    'make:done',
    'compare:done',
    'publish:done',
  ]);
});

test('a failure lands on the step that was running, with the error', () => {
  const build = changeSteps(
    'failed',
    'Layer guard: import "lodash" is not allowed',
    'editing',
  );
  expect(view(build)).toEqual([
    'queue:done',
    'make:error',
    'compare:pending',
    'publish:pending',
  ]);
  expect(build[1]!.detail).toBe('Layer guard: import "lodash" is not allowed');
  expect(
    changeReply(
      'add a chart',
      'failed',
      'Layer guard: import "lodash" is not allowed',
      'editing',
    ),
  ).toBe(
    'That change failed: Layer guard: import "lodash" is not allowed. Your app is unchanged.',
  );

  const publish = changeSteps(
    'failed',
    'Deployment not visible on prod',
    'publishing',
  );
  expect(view(publish)).toEqual([
    'queue:done',
    'make:done',
    'compare:done',
    'publish:error',
  ]);
  expect(
    changeReply(
      'add a chart',
      'failed',
      'Deployment not visible on prod',
      'publishing',
    ),
  ).toStartWith('Publishing failed: Deployment not visible on prod.');

  // Never seen editing (refused before the next poll) or seen only after it failed (a reload): it failed while being made.
  expect(
    view(
      changeSteps(
        'failed',
        'Layer guard: import "react" is not allowed',
        'queued',
      ),
    ),
  ).toEqual(['queue:done', 'make:error', 'compare:pending', 'publish:pending']);
  expect(
    changeSteps('failed', null).find((s) => s.status === 'error'),
  ).toMatchObject({ id: 'make', detail: 'See the watcher log.' });
});

test('a discard closes the publish step; a preview points at the compare bar', () => {
  expect(changeSteps('discarded', null, 'preview').at(-1)).toEqual({
    id: 'publish',
    title: 'Discarded; nothing was published',
    status: 'done',
  });
  expect(changeReply('  add a\nchart ', 'preview', null)).toBe(
    'Your change is ready: "add a chart". Flip **Current | New** in the bar at the bottom to compare, then **Publish** or **Discard**.',
  );
  expect(changeReply('add a chart', 'editing', null)).toBe('');
});
