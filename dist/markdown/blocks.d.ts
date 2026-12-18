import type { ElementContent } from 'hast';
import { type TexoMarkdownSafety } from './harden';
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
export declare const createMarkdownCache: () => TexoMarkdownCache;
/** Whether the document has reference definitions or footnotes (blocks then depend on each other). */
export declare const hasDefinitions: (markdown: string) => boolean;
/**
 * Blocks of a document that grows by appending (an AI reply mid-stream). Blocks that can no longer
 * change are kept from the previous call (same objects, so their rendering can be skipped) and only
 * the rest of the document is parsed again. A block is final once it ends with a blank line and two
 * more blocks follow it (the approach of vercel/streamdown's parse-blocks).
 */
export declare function parseMarkdownBlocks(markdown: string, safety?: TexoMarkdownSafety, cache?: TexoMarkdownCache): TexoMarkdownBlock[];
//# sourceMappingURL=blocks.d.ts.map