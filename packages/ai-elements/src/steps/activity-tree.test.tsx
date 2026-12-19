import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { BaseProvider } from '@texo/ui';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { TexoUIMessageAnyPart } from '../ui-message';
import {
  TexoActivityTree,
  getTexoActivitySteps,
  getTexoActivitySummary,
} from './activity-tree';

const view = (node: ReactNode) => <BaseProvider>{node}</BaseProvider>;
const head = () =>
  screen
    .getAllByRole('button')
    .find((b) => b.parentElement?.hasAttribute('data-activity-tree'))!;

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const thought: TexoUIMessageAnyPart = {
  type: 'reasoning',
  state: 'done',
  text: '**Checking** which trucks overspent.\n\nThen the totals.',
};
const query = (
  id: string,
  table: string,
  state: 'input-available' | 'output-available' | 'output-error',
): TexoUIMessageAnyPart => ({
  type: 'tool-query',
  toolCallId: id,
  state,
  title: `${table}: totals by office, last 90 days`,
  input: { table, kind: 'sum', by: ['office'] },
  ...(state === 'output-available' ? { output: '42 rows' } : {}),
  ...(state === 'output-error' ? { errorText: 'Unknown table techs' } : {}),
});
const spec: TexoUIMessageAnyPart = {
  type: 'tool-spec',
  toolCallId: 'spec',
  state: 'output-available',
  title: 'the Overview page spec',
  input: 'root = Page("Overview", [chart])\nchart = BarChart(trucks)',
  output: '2 lines',
};

describe('getTexoActivitySteps', () => {
  it('reads each part as a step: its kind, the verb in the tense of its status and one detail line', () => {
    const steps = getTexoActivitySteps(
      [
        thought,
        { type: 'text', text: 'Here is what I found.' },
        query('a', 'techs', 'output-available'),
        query('b', 'trucks', 'input-available'),
        spec,
      ],
      true,
    );
    expect(steps.map((s) => [s.kind, s.label, s.status, s.detail])).toEqual([
      ['thought', 'Thought', 'done', 'Checking which trucks overspent.'],
      [
        'query',
        'Queried',
        'done',
        'techs: totals by office, last 90 days · 42 rows',
      ],
      [
        'query',
        'Querying',
        'running',
        'trucks: totals by office, last 90 days',
      ],
      ['spec', 'Wrote', 'done', 'the Overview page spec · 2 lines'],
    ]);
  });

  it('reads a call without output after the run as failed, and an error with its message', () => {
    const steps = getTexoActivitySteps([
      query('a', 'trucks', 'input-available'),
      query('b', 'techs', 'output-error'),
      {
        type: 'tool-searchFillups',
        toolCallId: 'c',
        state: 'output-available',
        input: { truck: 'T-12' },
      },
    ]);
    expect(steps.map((s) => [s.label, s.status, s.detail])).toEqual([
      ['Query failed', 'error', 'trucks: totals by office, last 90 days'],
      [
        'Query failed',
        'error',
        'techs: totals by office, last 90 days · Unknown table techs',
      ],
      ['Ran searchFillups', 'done', 'T-12'],
    ]);
  });

  it('skips an empty finished thought but keeps one still streaming', () => {
    const empty: TexoUIMessageAnyPart = {
      type: 'reasoning',
      state: 'streaming',
      text: '',
    };
    expect(getTexoActivitySteps([empty], false)).toEqual([]);
    expect(getTexoActivitySteps([empty], true)[0]?.label).toBe('Thinking');
  });
});

describe('getTexoActivitySummary', () => {
  it('counts the run by kind in the order each kind came, tables once each', () => {
    expect(
      getTexoActivitySummary(
        getTexoActivitySteps([
          thought,
          query('a', 'techs', 'output-available'),
          query('b', 'trucks', 'output-available'),
          query('c', 'techs', 'output-available'),
          spec,
        ]),
      ),
    ).toBe('Thought · queried 2 tables · wrote a page spec');
  });
});

describe('TexoActivityTree', () => {
  it('is open while live and ends in a live row with the running step and a timer', () => {
    render(
      view(
        <TexoActivityTree
          live
          parts={[thought, query('b', 'trucks', 'input-available')]}
        />,
      ),
    );
    expect(head().getAttribute('aria-expanded')).toBe('true');
    expect(head().textContent).toBe('Thought · queried 1 table');
    expect(screen.getByRole('status').textContent).toBe('Querying…');
    expect(document.querySelector('[data-activity-live]')?.textContent).toMatch(
      /Querying…\d+\.\ds$/,
    );
  });

  it('shows only the live row before the first step', () => {
    render(view(<TexoActivityTree live parts={[]} />));
    expect(screen.queryAllByRole('button')).toEqual([]);
    expect(screen.getByRole('status').textContent).toBe('Thinking…');
  });

  it('folds to "Worked 8s · 3 steps" when the run ends, and the reader can open it again', () => {
    const parts = [
      thought,
      query('a', 'trucks', 'output-available'),
      query('b', 'techs', 'output-available'),
    ];
    const { rerender } = render(view(<TexoActivityTree live parts={parts} />));
    rerender(view(<TexoActivityTree parts={parts} seconds={8} />));
    expect(head().getAttribute('aria-expanded')).toBe('false');
    expect(head().textContent).toBe('Worked 8s · 3 steps');
    expect(document.querySelector('[data-activity-live]')).toBeNull();
    fireEvent.click(head());
    expect(head().getAttribute('aria-expanded')).toBe('true');
  });

  it('measures how long it worked when no seconds are given', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(0);
    const parts = [query('a', 'trucks', 'output-available')];
    const { rerender } = render(view(<TexoActivityTree live parts={parts} />));
    vi.setSystemTime(12_400);
    rerender(view(<TexoActivityTree parts={parts} />));
    expect(head().textContent).toBe('Worked 12s · 1 step');
  });

  it('opens a step to its real detail: the query it ran, a failed check with its message', () => {
    render(
      view(
        <TexoActivityTree
          defaultOpen
          seconds={14}
          parts={[
            query('a', 'trucks', 'output-available'),
            {
              type: 'tool-check',
              toolCallId: 'lint',
              state: 'output-error',
              title: 'the guardrails',
              errorText:
                'Trucks.tsx:12 texo/no-raw-px: gap={4} is a raw size.\nUse a spacing token.',
            },
          ]}
        />,
      ),
    );
    expect(head().textContent).toBe('Worked 14s · 2 steps· 1 failed');
    const [queried, check] = screen
      .getAllByRole('button')
      .filter((b) => b !== head());
    expect(queried!.textContent).toContain('Queried');
    expect(queried!.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(queried!);
    expect(queried!.getAttribute('aria-expanded')).toBe('true');
    expect(document.body.textContent).toContain('"table": "trucks"');
    // The row count shows in full under the query, not only at the end of a line a narrow column cuts off.
    expect(screen.getByText('42 rows')).toBeTruthy();
    fireEvent.click(check!);
    expect(check!.textContent).toContain('Check failed');
    expect(document.body.textContent).toContain('Use a spacing token.');
  });

  it('makes a step with nothing more to show a plain row, not a toggle', () => {
    render(
      view(
        <TexoActivityTree
          defaultOpen
          parts={[
            {
              type: 'tool-check',
              toolCallId: 'types',
              state: 'output-available',
              title: 'types',
              output: 'Passed',
            },
          ]}
        />,
      ),
    );
    expect(screen.getAllByRole('button')).toEqual([head()]);
    expect(document.body.textContent).toContain('types · Passed');
  });
});
