import type { ElementContent, Root as HastRoot } from 'hast';
import { defaultSchema, sanitize } from 'hast-util-sanitize';
import type { Parent as MdastParent, Root as MdastRoot } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmFromMarkdown } from 'mdast-util-gfm';
import { toHast } from 'mdast-util-to-hast';
import { gfm } from 'micromark-extension-gfm';
import { INCOMPLETE_IMAGE_PLACEHOLDER } from 'remend';

import { hardenUrls, type TexoMarkdownSafety } from './harden';

/** One top-level markdown block: its source text and the sanitized HTML tree it renders. */
export interface TexoMarkdownBlock {
  source: string;
  nodes: ElementContent[];
}

/** Incremental state for one streaming document; pass the same object for every update. */
export interface TexoMarkdownCache {
  key?: string;
  stable: TexoMarkdownBlock[];
  stableSource: string;
}

export const createMarkdownCache = (): TexoMarkdownCache => ({
  stable: [],
  stableSource: '',
});

// GitHub's schema: no raw HTML, no inline styles, no classes beyond `language-*` on code and the
// task list markers. Raw HTML never reaches it (mdast-util-to-hast drops it), so the only ids are
// the footnote ids mdast-util-to-hast already prefixes with `user-content-`; a second prefix would
// break the footnote links.
const schema = { ...defaultSchema, clobberPrefix: '' };

/** Drops images whose URL has not arrived yet (remend's placeholder), so a half-written image shows nothing. */
function dropIncompleteImages(node: MdastParent) {
  node.children = node.children.filter(
    (child) =>
      !(child.type === 'image' && child.url === INCOMPLETE_IMAGE_PLACEHOLDER),
  );
  for (const child of node.children)
    if ('children' in child) dropIncompleteImages(child);
}

const micromarkExtensions = [gfm()];
const mdastExtensions = [gfmFromMarkdown()];

const cleaners = new Map<string, (tree: HastRoot) => void>();

/** Sanitizes one block's hast, then limits its URLs (sanitizing drops positions, so it runs after the split). */
function cleanerFor(safety: TexoMarkdownSafety) {
  const key = JSON.stringify([
    safety.allowedLinkPrefixes,
    safety.allowedImagePrefixes,
    safety.defaultOrigin,
  ]);
  let cleaner = cleaners.get(key);
  if (!cleaner) {
    cleaner = hardenUrls(safety);
    cleaners.set(key, cleaner);
  }
  return { key, cleaner };
}

// A reference link or footnote resolves only against a definition in the same tree, so documents
// that use them are parsed whole every time instead of reusing their finished blocks.
const DEFINITION = /^ {0,3}\[[^\]\n]+\]:|\[\^[\w-]+\]/m;

/** Whether the document has reference definitions or footnotes (blocks then depend on each other). */
export const hasDefinitions = (markdown: string) => DEFINITION.test(markdown);

function clean(nodes: ElementContent[], harden: (tree: HastRoot) => void) {
  const tree = sanitize({ type: 'root', children: nodes }, schema) as HastRoot;
  harden(tree);
  return tree.children as ElementContent[];
}

/** Splits `markdown` into its top-level blocks and turns each into a sanitized HTML tree. */
function parse(
  markdown: string,
  harden: (tree: HastRoot) => void,
): TexoMarkdownBlock[] {
  const mdast: MdastRoot = fromMarkdown(markdown, {
    extensions: micromarkExtensions,
    mdastExtensions,
  });
  const starts = mdast.children.map((node) => node.position?.start.offset ?? 0);
  if (!starts.length) return [];
  const groups: ElementContent[][] = starts.map(() => []);
  dropIncompleteImages(mdast);
  const hast = toHast(mdast) as HastRoot;
  let block = 0;
  for (const node of hast.children) {
    if (node.type === 'doctype') continue;
    const offset = node.position?.start.offset;
    if (offset === undefined) {
      // Footnotes section (no source position): part of the last block. Newlines between blocks: dropped.
      if (node.type === 'element') groups[groups.length - 1]!.push(node);
      continue;
    }
    while (block + 1 < starts.length && offset >= starts[block + 1]!)
      block += 1;
    groups[block]!.push(node);
  }
  return starts.map((start, i) => ({
    // A block owns the blank lines after it, so `source` tells whether it has ended.
    source: markdown.slice(
      i === 0 ? 0 : start,
      starts[i + 1] ?? markdown.length,
    ),
    nodes: groups[i]!.length ? clean(groups[i]!, harden) : [],
  }));
}

/**
 * Blocks of a document that grows by appending (an AI reply mid-stream). Blocks that can no longer
 * change are kept from the previous call (same objects, so their rendering can be skipped) and only
 * the rest of the document is parsed again. A block is final once it ends with a blank line and two
 * more blocks follow it (the approach of vercel/streamdown's parse-blocks).
 */
export function parseMarkdownBlocks(
  markdown: string,
  safety: TexoMarkdownSafety = {},
  cache?: TexoMarkdownCache,
): TexoMarkdownBlock[] {
  const { key, cleaner } = cleanerFor(safety);
  const reusable =
    cache &&
    cache.key === key &&
    cache.stable.length > 0 &&
    markdown.length > cache.stableSource.length &&
    markdown.startsWith(cache.stableSource) &&
    !hasDefinitions(markdown);
  const blocks = reusable
    ? cache.stable.concat(
        parse(markdown.slice(cache.stableSource.length), cleaner),
      )
    : parse(markdown, cleaner);
  if (cache) {
    let stable = 0;
    if (!hasDefinitions(markdown)) {
      for (let i = blocks.length - 3; i >= 0; i -= 1) {
        if (blocks[i].source.endsWith('\n\n')) {
          stable = i + 1;
          break;
        }
      }
    }
    cache.key = key;
    cache.stable = blocks.slice(0, stable);
    cache.stableSource = cache.stable.map((b) => b.source).join('');
  }
  return blocks;
}
