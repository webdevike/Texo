import { type RemendOptions } from 'remend';
export type TexoMarkdownRepairOptions = RemendOptions;
/**
 * Completes markdown that is still being written (an AI reply mid-stream), so every intermediate
 * state renders as what it will become: unterminated bold, italic, strikethrough and inline code are
 * closed, a link whose URL has not arrived shows as its text, a half-written image is dropped, and a
 * table shows as a table from its header row. Built on remend (Apache-2.0, vercel/streamdown).
 */
export declare function repairMarkdown(text: string, options?: TexoMarkdownRepairOptions): string;
//# sourceMappingURL=repair.d.ts.map