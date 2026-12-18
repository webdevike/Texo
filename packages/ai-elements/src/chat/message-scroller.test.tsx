import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { BaseProvider } from '@texo/ui';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { TexoMessage } from './message';
import { TexoMessageScroller } from './message-scroller';
import {
  distanceFromEnd,
  followAfterScroll,
  scrollTargetAfterChange,
} from './scroll-follow';

const LINE = 24;
const at = (scrollTop: number, scrollHeight = 1000, clientHeight = 200) => ({
  scrollTop,
  scrollHeight,
  clientHeight,
});

describe('followAfterScroll', () => {
  it('follows again once the reader reaches the end, within a line', () => {
    expect(followAfterScroll(false, 500, at(800), LINE)).toBe(true);
    expect(followAfterScroll(false, 500, at(790), LINE)).toBe(true);
  });

  it('releases the view when the reader scrolls up past a line from the end', () => {
    expect(followAfterScroll(true, 800, at(700), LINE)).toBe(false);
  });

  it('keeps following while a scroll to the end is still on its way down', () => {
    expect(followAfterScroll(true, 300, at(500), LINE)).toBe(true);
  });

  it('stays released while the reader scrolls down but not to the end', () => {
    expect(followAfterScroll(false, 300, at(500), LINE)).toBe(false);
  });
});

describe('scrollTargetAfterChange', () => {
  it('sticks to the end while following as the reply grows', () => {
    expect(scrollTargetAfterChange(true, false, at(800, 1200))).toBe(1000);
  });

  it('keeps the reader in place when they scrolled up', () => {
    expect(scrollTargetAfterChange(false, false, at(300, 1200))).toBeNull();
  });

  it('scrolls to the end for a new turn even when the reader had scrolled up', () => {
    expect(scrollTargetAfterChange(false, true, at(300, 1200))).toBe(1000);
  });

  it('does nothing when the view is already at the end or the content fits', () => {
    expect(scrollTargetAfterChange(true, false, at(800))).toBeNull();
    expect(scrollTargetAfterChange(true, false, at(0, 150))).toBeNull();
  });

  it('measures the distance to the end, never below zero', () => {
    expect(distanceFromEnd(at(300))).toBe(500);
    expect(distanceFromEnd(at(900))).toBe(0);
  });
});

describe('TexoMessageScroller', () => {
  const observers: ResizeObserverCallback[] = [];
  const original = globalThis.ResizeObserver;
  beforeEach(() => {
    observers.length = 0;
    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        observers.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  });
  afterEach(() => {
    cleanup();
    globalThis.ResizeObserver = original;
  });

  /** A viewport 200px tall over content of `height.value` px, as a browser would lay it out. */
  function mount(turns: string[]) {
    const view = (list: string[]) => (
      <BaseProvider>
        <TexoMessageScroller h={200}>
          {list.map((text, i) => (
            <TexoMessage
              key={i}
              from={i % 2 ? 'assistant' : 'user'}
              text={text}
            />
          ))}
        </TexoMessageScroller>
      </BaseProvider>
    );
    const result = render(view(turns));
    const viewport = screen.getByRole('log');
    const height = { value: 0 };
    let top = 0;
    Object.defineProperty(viewport, 'clientHeight', {
      configurable: true,
      get: () => 200,
    });
    Object.defineProperty(viewport, 'scrollHeight', {
      configurable: true,
      get: () => height.value,
    });
    Object.defineProperty(viewport, 'scrollTop', {
      configurable: true,
      get: () => top,
      set: (value: number) => {
        top = Math.max(0, Math.min(value, height.value - 200));
      },
    });
    viewport.scrollTo = ((options: ScrollToOptions) => {
      viewport.scrollTop = options.top ?? 0;
      fireEvent.scroll(viewport);
    }) as typeof viewport.scrollTo;
    const layout = (contentHeight: number) =>
      act(() => {
        height.value = contentHeight;
        for (const callback of observers) callback([], {} as ResizeObserver);
      });
    const scrollBy = (scrollTop: number) =>
      act(() => {
        viewport.scrollTop = scrollTop;
        fireEvent.scroll(viewport);
      });
    return {
      viewport,
      layout,
      scrollBy,
      rerender: (list: string[]) => result.rerender(view(list)),
    };
  }

  it('follows a growing reply while the reader is at the end', () => {
    const { viewport, layout } = mount([
      'Which accounts overspent?',
      'ACC-11 and',
    ]);
    layout(1000);
    expect(viewport.scrollTop).toBe(800);
    layout(1300);
    expect(viewport.scrollTop).toBe(1100);
    expect(screen.queryByRole('button', { name: 'Scroll to end' })).toBeNull();
  });

  it('keeps the reader in place after they scroll up, and offers Scroll to end', async () => {
    const { viewport, layout, scrollBy } = mount([
      'Which accounts overspent?',
      'ACC-11 and',
    ]);
    layout(1000);
    scrollBy(300);
    layout(1400);
    expect(viewport.scrollTop).toBe(300);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Scroll to end' }),
    );
    expect(viewport.scrollTop).toBe(1200);
    layout(1500);
    expect(viewport.scrollTop).toBe(1300);
  });

  it('scrolls to the end when the person sends a new message', () => {
    const { viewport, layout, scrollBy, rerender } = mount([
      'Which accounts overspent?',
      'ACC-11 and ACC-03.',
    ]);
    layout(1000);
    scrollBy(100);
    rerender([
      'Which accounts overspent?',
      'ACC-11 and ACC-03.',
      'And last week?',
    ]);
    layout(1200);
    expect(viewport.scrollTop).toBe(1000);
  });
});
