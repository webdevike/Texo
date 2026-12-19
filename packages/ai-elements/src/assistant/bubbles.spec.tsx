import { act, cleanup, render } from '@testing-library/react';
import { BaseProvider } from '@texo/ui';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TexoBubbles } from './bubbles';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const view = (bubbles: string[], streaming: boolean) => (
  <BaseProvider>
    <TexoBubbles from="assistant" bubbles={bubbles} streaming={streaming} />
  </BaseProvider>
);
const shown = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-texo-turn] > [data-from]')].map((b) =>
    (b.textContent ?? '').trim(),
  );

describe('TexoBubbles streaming', () => {
  it('reveals text that arrives in chunks a word at a time, then all of it once the reply is done', () => {
    const { container, rerender } = render(
      view(['T-05 overspent the most'], true),
    );
    expect(shown(container)).toEqual([]);
    act(() => vi.advanceTimersByTime(40));
    expect(shown(container)).toEqual(['T-05']);
    act(() => vi.advanceTimersByTime(35));
    expect(shown(container)).toEqual(['T-05 overspent']);
    // The next poll brings a second bubble; the reveal carries on into it.
    rerender(view(['T-05 overspent the most', 'Want a chart?'], true));
    act(() => vi.advanceTimersByTime(35 * 3));
    expect(shown(container)).toEqual(['T-05 overspent the most', 'Want']);
    // Done: the rest shows within a few ticks and the message stops streaming.
    rerender(view(['T-05 overspent the most', 'Want a chart?'], false));
    act(() => vi.advanceTimersByTime(35 * 3));
    expect(shown(container)).toEqual([
      'T-05 overspent the most',
      'Want a chart?',
    ]);
    expect(container.querySelector('[data-streaming]')).toBeNull();
  });

  it('shows a message that was already written (history) at once', () => {
    const { container } = render(view(['Done.', 'Anything else?'], false));
    expect(shown(container)).toEqual(['Done.', 'Anything else?']);
  });

  it('catches up fast when far behind', () => {
    const long = Array.from({ length: 80 }, (_, i) => `word${i}`).join(' ');
    const { container } = render(view([long], true));
    act(() => vi.advanceTimersByTime(35 * 20));
    // Far more than 20 words in 20 ticks, but not all of them yet.
    const words = shown(container)[0]!.split(' ').length;
    expect(words).toBeGreaterThan(40);
    expect(words).toBeLessThan(80);
  });
});
