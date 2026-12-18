/** Value formats shared by stats, tables and record details, so numbers read the same everywhere. */
export type TexoFormat =
  | 'text'
  | 'number'
  | 'integer'
  | 'currency'
  | 'percent'
  | 'date'
  | 'datetime';

export interface TexoFormatOptions {
  /** ISO 4217 code for `currency` (default USD). */
  currency?: string;
  /** Fraction digits for `number`, `currency` and `percent`. */
  digits?: number;
  /** Compact notation (12.3K, 4.5M) for big numbers in stats. */
  compact?: boolean;
}

const EMPTY = '-';

/**
 * Formats a value for display. `percent` takes a ratio (0.25 -> 25%). Dates accept `YYYY-MM-DD`
 * strings (read as calendar dates, never shifted by time zone), ISO timestamps or Date objects.
 */
export function formatTexoValue(
  value: unknown,
  format: TexoFormat = 'text',
  options: TexoFormatOptions = {},
): string {
  if (value === null || value === undefined || value === '') return EMPTY;
  const { currency = 'USD', digits, compact } = options;
  const notation = compact ? 'compact' : 'standard';
  switch (format) {
    case 'number':
    case 'integer':
    case 'currency':
    case 'percent': {
      const n = typeof value === 'number' ? value : Number(value);
      if (!Number.isFinite(n)) return String(value);
      if (format === 'integer')
        return new Intl.NumberFormat('en-US', {
          notation,
          maximumFractionDigits: 0,
        }).format(n);
      if (format === 'currency') {
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency,
          notation,
          minimumFractionDigits: digits ?? (compact ? 0 : 2),
          maximumFractionDigits: digits ?? (compact ? 1 : 2),
        }).format(n);
      }
      if (format === 'percent') {
        return new Intl.NumberFormat('en-US', {
          style: 'percent',
          maximumFractionDigits: digits ?? 1,
        }).format(n);
      }
      return new Intl.NumberFormat('en-US', {
        notation,
        maximumFractionDigits: digits ?? 2,
      }).format(n);
    }
    case 'date':
    case 'datetime': {
      const date =
        typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
          ? new Date(`${value}T00:00:00Z`)
          : new Date(value as string | number | Date);
      if (Number.isNaN(date.getTime())) return String(value);
      const dateOnly = typeof value === 'string' && value.length === 10;
      return new Intl.DateTimeFormat('en-US', {
        dateStyle: 'medium',
        ...(format === 'datetime' && !dateOnly ? { timeStyle: 'short' } : {}),
        ...(dateOnly ? { timeZone: 'UTC' } : {}),
      }).format(date);
    }
    default:
      return String(value);
  }
}
