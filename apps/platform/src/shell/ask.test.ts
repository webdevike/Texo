import { expect, test } from 'bun:test';
import type {
  AssistantChange,
  AssistantMessage,
  ChangeState,
} from '../assistant';
import { changeToFollow, openable, peekLine } from './ask';

const pages = [
  { path: '/techs', title: 'Techs', nav: true },
  { path: '/techs/:id', title: 'Tech', nav: false },
  { path: '/top-techs', title: 'Top techs', nav: true },
];

test('a link to a detail page opens the record he is on or last saw, else its list', () => {
  const top = { label: 'Open Top techs', to: '/top-techs' };
  expect(openable(top, '/techs/4', [], pages)).toBe(top);
  const tech = { label: 'Open Tech', to: '/techs/:id' };
  expect(openable(tech, '/techs/4', ['/top-techs'], pages)).toEqual({
    label: 'Open Tech',
    to: '/techs/4',
  });
  expect(
    openable(tech, '/top-techs', ['/top-techs', '/techs/9', '/techs/2'], pages),
  ).toEqual({ label: 'Open Tech', to: '/techs/9' });
  expect(openable(tech, '/top-techs', ['/techs'], pages)).toEqual({
    label: 'Open Techs',
    to: '/techs',
  });
  expect(
    openable({ label: 'Open Job', to: '/jobs/:id' }, '/techs', [], pages),
  ).toBeNull();
});

const change = (id: string, state: ChangeState): AssistantChange => ({
  id,
  prompt: 'Top techs page',
  state,
  error: null,
  details: null,
  activity: null,
  status: '',
  spec: null,
  rounds: [],
});
const message = (
  id: string,
  extra: Partial<AssistantMessage> = {},
): AssistantMessage => ({
  id,
  role: 'assistant',
  text: '',
  bubbles: [],
  at: '2026-12-19T10:00:00Z',
  ...extra,
});

test('a ready round takes him to its page as New once its preview is on screen, and the publish lands there', () => {
  const link = { label: 'Open Top techs', to: '/top-techs' };
  const asked = message('1', { change: change('c1', 'queued') });
  // A ready round waits for its draft to be in preview.
  expect(
    changeToFollow(
      [
        asked,
        message('2', { change: change('c1', 'revising'), round: 1, link }),
      ],
      new Set(),
    ),
  ).toBeNull();
  const ready = message('2', {
    change: change('c1', 'preview'),
    round: 1,
    link,
  });
  expect(changeToFollow([asked, ready], new Set())).toEqual({
    id: '2',
    link,
    preview: true,
    build: 'v=c1',
  });
  expect(changeToFollow([asked, ready], new Set(['2']))).toBeNull();
  // Round 2 shows in the round's own build.
  const round2 = message('4', {
    change: change('c1', 'preview'),
    round: 2,
    link,
  });
  expect(changeToFollow([ready, round2], new Set(['2']))?.build).toBe('v=c1.2');
  // Published: the note's link, in the published build.
  const live = change('c1', 'live');
  const note = message('6', { change: live, link });
  expect(
    changeToFollow([{ ...ready, change: live }, note], new Set(['2'])),
  ).toEqual({ id: '6', link, preview: false, build: 'v=c1' });
  // A change that made no page (a theme) takes him nowhere.
  expect(
    changeToFollow([message('7', { change: live })], new Set()),
  ).toBeNull();
});

test('the peek bar says what is running, else the last reply', () => {
  const building = {
    ...change('c1', 'editing'),
    status: 'Building it',
  };
  const messages = [
    message('1', { bubbles: ['**Done.** It has 3 rows.\n\nMore here.'] }),
    message('2', { change: building }),
  ];
  const line = (over: Partial<Parameters<typeof peekLine>[0]>) =>
    peekLine({
      name: 'Eva',
      messages,
      thinking: false,
      change: null,
      ...over,
    });
  expect(line({ thinking: true })).toEqual({ text: 'Thinking', live: true });
  expect(line({ change: { id: 'c1', state: 'editing' } })).toEqual({
    text: 'Building it',
    live: true,
  });
  expect(
    line({
      messages: [
        message('2', { change: { ...building, status: 'Ready to compare' } }),
      ],
      change: { id: 'c1', state: 'preview' },
    }),
  ).toEqual({ text: 'Ready to compare', live: false });
  expect(line({})).toEqual({ text: 'Done. It has 3 rows.', live: false });
  expect(line({ messages: [] })).toEqual({
    text: 'Ask Eva anything',
    live: false,
  });
});
