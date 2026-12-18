import { cleanup, render } from '@testing-library/react';
import { BaseProvider } from '@texo/ui';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type * as JsxRuntime from 'hast-util-to-jsx-runtime';

import { TEXO_MARKDOWN_SAMPLE } from './sample';
import { TexoStreamingMarkdown } from './texo-streaming-markdown';

// Count block renders: every block that renders converts its tree once.
const conversions = vi.hoisted(() => ({ count: 0 }));
vi.mock('hast-util-to-jsx-runtime', async (load) => {
  const actual = await load<typeof JsxRuntime>();
  return {
    ...actual,
    toJsxRuntime: (...args: Parameters<typeof actual.toJsxRuntime>) => {
      conversions.count += 1;
      return actual.toJsxRuntime(...args);
    },
  };
});

afterEach(cleanup);

const view = (text: string, streaming = true) => (
  <BaseProvider>
    <TexoStreamingMarkdown streaming={streaming}>{text}</TexoStreamingMarkdown>
  </BaseProvider>
);

describe('TexoStreamingMarkdown', () => {
  it('renders the sample with Texo components', () => {
    const { container } = render(view(TEXO_MARKDOWN_SAMPLE, false));
    expect(container.querySelector('h2')?.textContent).toBe(
      'Expense review for November',
    );
    expect(container.querySelectorAll('table tbody tr')).toHaveLength(3);
    expect(
      container
        .querySelector('a[href="https://example.com/contracts/acme-supply"]')
        ?.getAttribute('target'),
    ).toBe('_blank');
    expect(
      container.querySelector('[data-language="sql"]')?.textContent,
    ).toContain('group by category');
    expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(
      2,
    );
    expect(
      container.querySelector<HTMLInputElement>('input[type="checkbox"]')
        ?.checked,
    ).toBe(true);
    expect(container.querySelector('ol')?.children).toHaveLength(3);
  });

  // One update per character of the sample (about 1,500 renders): ~4 s on CI, so the 5 s default is too tight.
  it(
    're-renders only the block that changed while a reply streams',
    { timeout: 20_000 },
    () => {
      const { container, rerender } = render(view(''));
      let blocksBefore = 0;
      for (let end = 1; end <= TEXO_MARKDOWN_SAMPLE.length; end += 1) {
        conversions.count = 0;
        rerender(view(TEXO_MARKDOWN_SAMPLE.slice(0, end)));
        // Appending text touches the last block, and at most the one before it as it ends.
        expect(conversions.count, `update at ${end} chars`).toBeLessThanOrEqual(
          2,
        );
        const blocks =
          container.querySelector('[data-streaming]')!.children.length;
        expect(blocks, `blocks at ${end} chars`).toBeGreaterThanOrEqual(
          blocksBefore - 1,
        );
        blocksBefore = blocks;
      }
      expect(container.querySelector('[data-language="sql"]')).not.toBeNull();
    },
  );

  it('keeps the rendered elements of finished blocks while streaming', () => {
    const split = TEXO_MARKDOWN_SAMPLE.indexOf('### Next steps');
    const { container, rerender } = render(
      view(TEXO_MARKDOWN_SAMPLE.slice(0, split)),
    );
    const table = container.querySelector('table');
    const heading = container.querySelector('h2');
    for (let end = split; end <= TEXO_MARKDOWN_SAMPLE.length; end += 5)
      rerender(view(TEXO_MARKDOWN_SAMPLE.slice(0, end)));
    // Same DOM nodes: nothing above the streaming tail was replaced (no flicker).
    expect(container.querySelector('table')).toBe(table);
    expect(container.querySelector('h2')).toBe(heading);
  });
});
