/** Value formats shared by stats, tables and record details, so numbers read the same everywhere. */
export type TexoFormat = 'text' | 'number' | 'integer' | 'currency' | 'percent' | 'date' | 'datetime';
export interface TexoFormatOptions {
    /** ISO 4217 code for `currency` (default USD). */
    currency?: string;
    /** Fraction digits for `number`, `currency` and `percent`. */
    digits?: number;
    /** Compact notation (12.3K, 4.5M) for big numbers in stats. */
    compact?: boolean;
}
/**
 * Formats a value for display. `percent` takes a ratio (0.25 -> 25%). Dates accept `YYYY-MM-DD`
 * strings (read as calendar dates, never shifted by time zone), ISO timestamps or Date objects.
 */
export declare function formatTexoValue(value: unknown, format?: TexoFormat, options?: TexoFormatOptions): string;
//# sourceMappingURL=format.d.ts.map