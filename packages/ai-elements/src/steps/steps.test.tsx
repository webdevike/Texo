import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { BaseProvider } from '@texo/ui';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { TexoToolPart, TexoToolState } from '../ui-message';
import { TexoReasoning } from './reasoning';
import { TexoTool } from './tool';

const view = (node: ReactNode) => <BaseProvider>{node}</BaseProvider>;
const toggle = () => screen.getByRole('button');

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('TexoReasoning', () => {
  it('measures how long it thought from when streaming started to when it stopped', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(0);
    const { rerender } = render(
      view(<TexoReasoning text="Comparing Acme Supply" streaming />),
    );
    expect(screen.getByText('Thinking')).toBeTruthy();
    vi.setSystemTime(4_400);
    rerender(
      view(
        <TexoReasoning
          text="Comparing Acme Supply to list prices."
          streaming={false}
        />,
      ),
    );
    expect(screen.getByText('Thought for 4s')).toBeTruthy();
  });

  it('prefers a given duration and reads "Thought" without one', () => {
    const { rerender } = render(
      view(<TexoReasoning text="Done." duration={95} />),
    );
    expect(screen.getByText('Thought for 1m 35s')).toBeTruthy();
    rerender(view(<TexoReasoning text="Done." />));
    expect(screen.getByText('Thought')).toBeTruthy();
  });

  it('opens while streaming and closes after, unless the reader toggled it', () => {
    const { rerender } = render(
      view(<TexoReasoning text="Checking fills" streaming />),
    );
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    rerender(view(<TexoReasoning text="Checking fills." />));
    expect(toggle().getAttribute('aria-expanded')).toBe('false');

    cleanup();
    const second = render(
      view(<TexoReasoning text="Checking fills" streaming />),
    );
    fireEvent.click(toggle());
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    second.rerender(view(<TexoReasoning text="Checking fills" streaming />));
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle());
    second.rerender(view(<TexoReasoning text="Checking fills." />));
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
  });

  it('follows a reasoning part, and has nothing to open before text arrives', () => {
    const { rerender } = render(
      view(
        <TexoReasoning
          part={{ type: 'reasoning', text: '', state: 'streaming' }}
          streaming
        />,
      ),
    );
    expect(screen.getByText('Thinking')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    rerender(
      view(
        <TexoReasoning
          part={{ type: 'reasoning', text: 'Done.', state: 'done' }}
          streaming
        />,
      ),
    );
    expect(screen.queryByText('Thinking')).toBeNull();
  });
});

describe('TexoTool', () => {
  const part = (
    state: TexoToolState,
    extra: Partial<TexoToolPart> = {},
  ): TexoToolPart => ({
    type: 'tool-searchInvoices',
    toolCallId: 'call-1',
    state,
    input: { week: '2026-12-08' },
    ...extra,
  });

  it.each<[TexoToolState, boolean, string, Partial<TexoToolPart>?]>([
    ['input-streaming', true, 'Running searchInvoices'],
    ['input-available', true, 'Running searchInvoices'],
    ['input-available', false, 'Failed to run searchInvoices'],
    ['approval-requested', true, 'Waiting to run searchInvoices'],
    [
      'approval-responded',
      true,
      'Running searchInvoices',
      { approval: { id: 'a1', approved: true } },
    ],
    [
      'approval-responded',
      true,
      'Denied searchInvoices',
      { approval: { id: 'a1', approved: false } },
    ],
    [
      'output-available',
      false,
      'Ran searchInvoices',
      { output: { count: 61 } },
    ],
    [
      'output-error',
      false,
      'Failed to run searchInvoices',
      { errorText: 'Timed out' },
    ],
    ['output-denied', false, 'Denied searchInvoices'],
  ])('%s (streaming %s) reads "%s"', (state, streaming, title, extra) => {
    render(view(<TexoTool part={part(state, extra)} streaming={streaming} />));
    expect(screen.getByText(title)).toBeTruthy();
  });

  it('waits instead of failing for a client-side tool after the stream stops', () => {
    render(view(<TexoTool part={part('input-available')} clientSide />));
    expect(screen.getByText('Waiting to run searchInvoices')).toBeTruthy();
  });

  it('is a plain line while running and expands once output arrives', () => {
    const { rerender } = render(
      view(<TexoTool part={part('input-available')} streaming />),
    );
    expect(screen.queryByRole('button')).toBeNull();
    rerender(
      view(
        <TexoTool part={part('output-available', { output: '61 fill-ups' })} />,
      ),
    );
    fireEvent.click(toggle());
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('61 fill-ups')).toBeTruthy();
  });

  it('builds the title with formatTitle from the state', () => {
    render(
      view(
        <TexoTool
          part={part('output-error', { errorText: 'Timed out' })}
          formatTitle={({ verb }) => `${verb} the fill-up search`}
        />,
      ),
    );
    expect(screen.getByText('Failed to run the fill-up search')).toBeTruthy();
  });
});
