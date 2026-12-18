/** Small, dependency-free color math for contrast-safe token resolution (sRGB hex only). */

export type Rgb = [number, number, number];

export function hexToRgb(hex: string): Rgb {
  const value = hex.replace('#', '');
  const full =
    value.length === 3 ? [...value].map((c) => c + c).join('') : value;
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`Not a hex color: ${hex}`);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as Rgb;
}

function rgbToHex([r, g, b]: Rgb): string {
  return (
    '#' +
    [r, g, b]
      .map((c) =>
        Math.round(Math.min(255, Math.max(0, c)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

/** `amount` of `b` mixed into `a` (0 = a, 1 = b). */
export function mix(a: string, b: string, amount: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * amount) as Rgb);
}

/** WCAG relative luminance. */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colors (1 to 21). */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Normal-size text needs 4.5:1 against its background (WCAG AA). */
export const AA_TEXT = 4.5;

/**
 * The first color in `candidates` that reaches `ratio` on `background`; if none does, the last
 * candidate darkened (or lightened) toward `fallback` until it does.
 */
export function firstReadable(
  candidates: readonly string[],
  background: string,
  fallback: string,
  ratio = AA_TEXT,
): string {
  const hit = candidates.find((color) => contrast(color, background) >= ratio);
  if (hit) return hit;
  const last = candidates[candidates.length - 1];
  for (let step = 0.05; step <= 1; step += 0.05) {
    const color = mix(last, fallback, step);
    if (contrast(color, background) >= ratio) return color;
  }
  return fallback;
}
