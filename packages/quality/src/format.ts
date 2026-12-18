import type { QualityReport } from './types.ts';

const clip = (s: string, n: number) =>
  s.length > n ? `${s.slice(0, n - 3)}...` : s;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** A compact plain-text table: a summary line per URL, then one row per issue. */
export function formatReport(report: QualityReport): string {
  const head = `${report.url.length > 100 ? `${report.url.slice(0, 97)}...` : report.url}  ${plural(report.counts.error, 'error')}, ${plural(report.counts.warning, 'warning')}`;
  if (!report.issues.length) return head;
  const rows = report.issues.map((i) => [
    i.severity,
    i.check,
    clip(i.selector, 48),
    i.text ? `"${clip(i.text, 24)}"` : '',
    i.detail,
  ]);
  const widths = [0, 1, 2, 3].map((c) =>
    Math.max(...rows.map((r) => r[c].length)),
  );
  return [
    head,
    ...rows.map(
      (r) =>
        `  ${r.map((cell, c) => (c < 4 ? cell.padEnd(widths[c]) : cell)).join('  ')}`,
    ),
  ].join('\n');
}
