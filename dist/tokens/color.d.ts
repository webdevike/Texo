/** Small, dependency-free color math for contrast-safe token resolution (sRGB hex only). */
export type Rgb = [number, number, number];
export declare function hexToRgb(hex: string): Rgb;
export declare function rgbToHex([r, g, b]: Rgb): string;
/** `amount` of `b` mixed into `a` (0 = a, 1 = b). */
export declare function mix(a: string, b: string, amount: number): string;
/** WCAG relative luminance. */
export declare function luminance(hex: string): number;
/** WCAG contrast ratio between two colors (1 to 21). */
export declare function contrast(a: string, b: string): number;
/** Normal-size text needs 4.5:1 against its background (WCAG AA). */
export declare const AA_TEXT = 4.5;
/**
 * The first color in `candidates` that reaches `ratio` on `background`; if none does, the last
 * candidate darkened (or lightened) toward `fallback` until it does.
 */
export declare function firstReadable(candidates: readonly string[], background: string, fallback: string, ratio?: number): string;
