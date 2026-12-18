import type { ElementContent } from 'hast';
import { describe, expect, it } from 'vitest';

import {
  createMarkdownCache,
  parseMarkdownBlocks,
  type TexoMarkdownBlock,
} from './blocks';
import { hastText } from './components';
import { repairMarkdown } from './repair';
import { TEXO_MARKDOWN_SAMPLE } from './sample';

/** The rendered tree of a repaired prefix, as tag names and text. */
function render(markdown: string) {
  return parseMarkdownBlocks(repairMarkdown(markdown)).flatMap((b) => b.nodes);
}
function find(nodes: ElementContent[], tag: string): ElementContent[] {
  return nodes.flatMap((n) =>
    n.type === 'element'
      ? [...(n.tagName === tag ? [n] : []), ...find(n.children, tag)]
      : [],
  );
}
const text = (nodes: ElementContent[]) => nodes.map(hastText).join('');

describe('repairMarkdown', () => {
  it.each([
    ['**bold', '**bold**', 'strong'],
    ['*italic', '*italic*', 'em'],
    ['***both', '***both***', 'strong'],
    ['~~gone', '~~gone~~', 'del'],
    ['run `npm i', 'run `npm i`', 'code'],
  ])('closes %j', (input, repaired, tag) => {
    expect(repairMarkdown(input)).toBe(repaired);
    expect(find(render(input), tag)).toHaveLength(1);
  });

  it('shows a link as its text until the URL is complete', () => {
    const nodes = render('See [the docs](https://exa');
    expect(find(nodes, 'a')).toHaveLength(0);
    expect(text(nodes)).toBe('See the docs');
    expect(
      find(render('See [the docs](https://example.com)'), 'a'),
    ).toHaveLength(1);
  });

  it('drops an image until its URL is complete', () => {
    const nodes = render('Chart: ![spend](https://example.com/sp');
    expect(find(nodes, 'img')).toHaveLength(0);
    expect(text(nodes)).not.toContain('![');
  });

  it('leaves markers inside an open code fence alone', () => {
    const input = '```js\nconst total = a ** b; // *not italic';
    expect(repairMarkdown(input)).toBe(input);
    const nodes = render(input);
    expect(find(nodes, 'em')).toHaveLength(0);
    expect(text(find(nodes, 'code'))).toBe(
      'const total = a ** b; // *not italic\n',
    );
  });

  it('renders a table from its header row', () => {
    expect(repairMarkdown('| Category | Orders |')).toBe(
      '| Category | Orders |\n| --- | --- |',
    );
    expect(
      find(render('Spend:\n\n| Category | Ord'), 'th').map(hastText),
    ).toEqual(['Category', 'Ord']);
  });

  it('completes a half-written delimiter row', () => {
    expect(repairMarkdown('| Category | Orders |\n| :-')).toBe(
      '| Category | Orders |\n| --- | --- |',
    );
    expect(
      find(render('| Category | Orders |\n| --- | -'), 'table'),
    ).toHaveLength(1);
    // A complete delimiter row keeps its alignment.
    expect(repairMarkdown('| a | b |\n| :--- | ---: |\n| 1')).toBe(
      '| a | b |\n| :--- | ---: |\n| 1',
    );
  });

  it('does not turn pipes inside a code fence into a table', () => {
    const input = '```\n| a | b |';
    expect(repairMarkdown(input)).toBe(input);
  });

  it.each(['- a\n- ', '1. a\n2.', 'Intro\n\n### ', 'Intro\n\n>'])(
    'holds back an empty block marker at the end of %j',
    (input) => {
      const nodes = render(input);
      expect(
        find(nodes, 'li').filter((li) => !hastText(li).trim()),
      ).toHaveLength(0);
      expect(find(nodes, 'h3')).toHaveLength(0);
      expect(find(nodes, 'blockquote')).toHaveLength(0);
    },
  );

  it('does not strike through a range like 20~25', () => {
    expect(find(render('Between 20~25 orders'), 'del')).toHaveLength(0);
  });

  // Walks every prefix of the sample (about 1,500 parses): ~3 s on CI, close to the 5 s default.
  it(
    'never shows raw markers at any point of a streamed reply',
    { timeout: 20_000 },
    () => {
      // Every prefix of a long reply, as a stream delivers it: no `**`, `~~` or `](` outside code.
      for (let end = 1; end <= TEXO_MARKDOWN_SAMPLE.length; end += 1) {
        const nodes = render(TEXO_MARKDOWN_SAMPLE.slice(0, end));
        const code = new Set(find(nodes, 'code').map(hastText));
        const visible = nodes.map((n) => hastText(n)).join('\n');
        const outsideCode = [...code].reduce(
          (all, c) => all.replace(c, ''),
          visible,
        );
        expect(outsideCode, `prefix of ${end} chars`).not.toMatch(
          /\*\*|~~|\]\(/,
        );
        // No empty bullet, list item or heading while its text is on the way.
        for (const tag of ['li', 'h2', 'h3'])
          expect(
            find(nodes, tag).filter((n) => !hastText(n).trim()),
            `empty ${tag} at ${end} chars`,
          ).toEqual([]);
      }
    },
  );
});

describe('parseMarkdownBlocks', () => {
  it('reuses finished blocks while a reply streams, with the same result as a full parse', () => {
    const cache = createMarkdownCache();
    let previous: TexoMarkdownBlock[] = [];
    let reused = 0;
    for (let end = 1; end <= TEXO_MARKDOWN_SAMPLE.length; end += 7) {
      const prefix = repairMarkdown(TEXO_MARKDOWN_SAMPLE.slice(0, end));
      const blocks = parseMarkdownBlocks(prefix, {}, cache);
      const full = parseMarkdownBlocks(prefix);
      const strip = (b: TexoMarkdownBlock[]) =>
        JSON.stringify(
          b.map((x) => [x.source, x.nodes]),
          (k, v) => (k === 'position' ? undefined : v),
        );
      expect(strip(blocks), `prefix of ${end} chars`).toBe(strip(full));
      reused += blocks.filter((b, i) => b === previous[i]).length;
      previous = blocks;
    }
    // Most blocks are carried over untouched from the previous update.
    expect(reused).toBeGreaterThan(200);
  });

  it('removes unsafe links and images and keeps safe ones', () => {
    const nodes = parseMarkdownBlocks(
      '[ok](https://example.com) [bad](javascript:alert(1)) [data](data:text/html,x) ![img](https://example.com/a.png) ![x](data:image/svg+xml,y)\n\n<script>alert(1)</script>',
    ).flatMap((b) => b.nodes);
    expect(
      find(nodes, 'a').map((a) =>
        a.type === 'element' ? a.properties.href : '',
      ),
    ).toEqual(['https://example.com']);
    expect(
      find(nodes, 'img').map((a) =>
        a.type === 'element' ? a.properties.src : '',
      ),
    ).toEqual(['https://example.com/a.png']);
    expect(find(nodes, 'script')).toHaveLength(0);
    expect(text(nodes)).toContain('bad');
  });

  it('limits links and images to the allowed prefixes', () => {
    const nodes = parseMarkdownBlocks(
      '[in](https://docs.example.com/a) [out](https://evil.test/) ![i](https://cdn.evil.test/x.png)',
      {
        allowedLinkPrefixes: ['https://docs.example.com/'],
        allowedImagePrefixes: ['https://cdn.example.com/'],
        defaultOrigin: 'https://docs.example.com',
      },
    ).flatMap((b) => b.nodes);
    expect(find(nodes, 'a').map(hastText)).toEqual(['in']);
    expect(find(nodes, 'img')).toHaveLength(0);
    expect(text(nodes)).toContain('out');
  });

  it('resolves reference links and footnotes across blocks', () => {
    const nodes = parseMarkdownBlocks(
      'See [the policy][p] and a note[^1].\n\n[p]: https://example.com/policy\n\n[^1]: The note.\n',
      {},
      createMarkdownCache(),
    ).flatMap((b) => b.nodes);
    const hrefs = find(nodes, 'a').map((a) =>
      a.type === 'element' ? String(a.properties.href) : '',
    );
    expect(hrefs[0]).toBe('https://example.com/policy');
    const footnote = hrefs.find((h) => h.startsWith('#'))!;
    // The footnote link points at an id that exists.
    const ids = find(nodes, 'li').map((li) =>
      li.type === 'element' ? String(li.properties.id) : '',
    );
    expect(ids).toContain(footnote.slice(1));
  });
});
