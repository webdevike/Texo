import { IconCalendar } from '@tabler/icons-react';

import { BaseDatePickerInput } from '../components';
import classes from './texo-business.module.css';

/** A date range as `YYYY-MM-DD` strings; `null` = open end. */
export type TexoDateRange = [string | null, string | null];

const iso = (date: Date) => date.toISOString().slice(0, 10);
const daysBefore = (date: Date, days: number) =>
  new Date(date.getTime() - days * 86_400_000);

/** Quick picks relative to `today` (default: now): last 7, 30 and 90 days, month and year to date. */
export function texoDateRangePresets(
  today: Date = new Date(),
): { label: string; value: [string, string] }[] {
  const end = iso(today);
  return [
    { label: 'Last 7 days', value: [iso(daysBefore(today, 6)), end] },
    { label: 'Last 30 days', value: [iso(daysBefore(today, 29)), end] },
    { label: 'Last 90 days', value: [iso(daysBefore(today, 89)), end] },
    { label: 'Month to date', value: [`${end.slice(0, 7)}-01`, end] },
    { label: 'Year to date', value: [`${end.slice(0, 4)}-01-01`, end] },
  ];
}

export interface TexoDateRangePickerProps {
  value: TexoDateRange;
  onChange: (value: TexoDateRange) => void;
  label?: string;
  /** Presets are relative to this day; pass the latest date in the data for historical data. */
  today?: Date;
  /** Earliest and latest selectable days (`YYYY-MM-DD`). */
  minDate?: string;
  maxDate?: string;
  /** Allow clearing back to "all time". */
  clearable?: boolean;
  /** Input size; `xs` matches a table toolbar's search and buttons. Default `sm`. */
  size?: 'xs' | 'sm';
}

/** Date range input with quick picks, for page toolbars and filter bars. */
export function TexoDateRangePicker({
  value,
  onChange,
  label,
  today,
  minDate,
  maxDate,
  clearable = true,
  size = 'sm',
}: TexoDateRangePickerProps) {
  return (
    <BaseDatePickerInput
      type="range"
      size={size}
      aria-label={label ?? 'Date range'}
      label={label}
      placeholder="All dates"
      value={value}
      onChange={(next) => onChange([next[0] ?? null, next[1] ?? null])}
      presets={texoDateRangePresets(today)}
      leftSection={<IconCalendar size={size === 'xs' ? 14 : 16} />}
      valueFormat="MMM D, YYYY"
      minDate={minDate}
      maxDate={maxDate}
      clearable={clearable}
      clearButtonProps={{
        'aria-label': 'Clear dates',
        className: classes.clearButton,
      }}
      miw="16rem"
      data-texo="date-range"
    />
  );
}

/** True when `date` (`YYYY-MM-DD` or ISO) falls inside the range (ends inclusive, null = open). */
export function inTexoDateRange(
  date: string | null | undefined,
  [from, to]: TexoDateRange,
): boolean {
  if (!date) return !from && !to;
  const day = date.slice(0, 10);
  return (!from || day >= from) && (!to || day <= to);
}
