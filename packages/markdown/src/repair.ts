import remend, { type RemendHandler, type RemendOptions } from 'remend';

export type TexoMarkdownRepairOptions = RemendOptions;

const TABLE_ROW = /^\s{0,3}\|.*\|.*$/;
const PARTIAL_DELIMITER = /^\s{0,3}\|?\s*:?-*:?\s*(\|\s*:?-*:?\s*)*\|?\s*$/;
const FULL_DELIMITER = /^\s{0,3}\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/;

/** Cells of a table row: `| a | b |` -> 2. */
function columnCount(row: string) {
  const inner = row.trim().replace(/^\|/, '').replace(/\|$/, '');
  return inner.split('|').length;
}

/**
 * A table whose header row has arrived but whose delimiter row has not reads as a paragraph of
 * pipes, then jumps to a table a few tokens later. Complete the delimiter row (or finish a partial
 * one) so the table is a table from its first row.
 */
const tables: RemendHandler = {
  name: 'texo-tables',
  priority: 90,
  handle(text) {
    const lines = text.split('\n');
    // The last paragraph-like run of lines: everything after the last blank line.
    let start = lines.length;
    while (start > 0 && lines[start - 1].trim() !== '') start -= 1;
    const block = lines.slice(start);
    if (!block.length || !TABLE_ROW.test(block[0])) return text;
    // Inside an open code fence, pipes are code.
    const fences = lines
      .slice(0, start)
      .filter((l) => /^\s{0,3}(```|~~~)/.test(l)).length;
    if (fences % 2 === 1) return text;
    const columns = columnCount(block[0]);
    if (columns < 2) return text;
    const delimiter = `|${' --- |'.repeat(columns)}`;
    if (block.length === 1)
      return `${text}${text.endsWith('\n') ? '' : '\n'}${delimiter}`;
    if (FULL_DELIMITER.test(block[1]) && columnCount(block[1]) >= columns)
      return text;
    if (!PARTIAL_DELIMITER.test(block[1])) return text;
    lines[start + 1] = delimiter;
    return lines.join('\n');
  },
};

const OPEN_FENCES = /^\s{0,3}(```|~~~)/gm;
const TRAILING_OPENER = /(^|\s)(\*{1,3}|_{1,3}|~{1,2}|`+|\[|!\[?)$/;
/** A list item, heading or quote marker on the last line with no text yet: an empty bullet or heading. */
const TRAILING_BLOCK_MARKER =
  /(^|\n)[ \t]*(?:[-+*]|\d{1,9}[.)]|#{1,6}|>)[ \t]*$/;

/**
 * An opening marker with nothing after it yet (`spend came in at **`) cannot be closed, so remend
 * leaves it and it would flash as literal asterisks; a list, heading or quote marker alone on the
 * last line would flash as an empty bullet or heading. Hold them back until their content arrives.
 */
const trailingOpeners: RemendHandler = {
  name: 'texo-trailing-openers',
  priority: 110,
  handle(text) {
    if ((text.match(OPEN_FENCES)?.length ?? 0) % 2 === 1) return text;
    return text
      .replace(TRAILING_BLOCK_MARKER, '$1')
      .replace(TRAILING_OPENER, '$1');
  },
};

/**
 * Completes markdown that is still being written (an AI reply mid-stream), so every intermediate
 * state renders as what it will become: unterminated bold, italic, strikethrough and inline code are
 * closed, a link whose URL has not arrived shows as its text, a half-written image is dropped, and a
 * table shows as a table from its header row. Built on remend (Apache-2.0, vercel/streamdown).
 */
export function repairMarkdown(
  text: string,
  options?: TexoMarkdownRepairOptions,
): string {
  return remend(text, {
    linkMode: 'text-only',
    ...options,
    handlers: [tables, trailingOpeners, ...(options?.handlers ?? [])],
  });
}
