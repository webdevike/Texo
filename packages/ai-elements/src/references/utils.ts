/** A URL's host without `www.` ("supplier.example.com"); the input itself when it is not a URL. */
export function getTexoSourceHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '') || url;
  } catch {
    return url;
  }
}

// CSI sequences (colors, cursor moves), OSC sequences (titles, links) and single-character escapes.
const ESC = String.fromCharCode(0x1b);
const BEL = String.fromCharCode(0x07);
const ANSI = new RegExp(
  `${ESC}\\[[0-?]*[ -/]*[@-~]|${ESC}\\][^${BEL}${ESC}]*(?:${BEL}|${ESC}\\\\)|${ESC}[@-Z\\\\-_]`,
  'g',
);

/** Terminal output without ANSI escape codes (colors, cursor moves, links), for plain display and copying. */
export function stripTexoAnsi(text: string): string {
  return text.replace(ANSI, '');
}

/** Milliseconds as a short duration: `320ms`, `4.2s`, `1m 12s`. */
export function formatTexoDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)}s`;
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.round((ms % 60_000) / 1000);
  return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
}
