/** A date range as `YYYY-MM-DD` strings; `null` = open end. */
export type TexoDateRange = [string | null, string | null];
/** Quick picks relative to `today` (default: now): last 7, 30 and 90 days, month and year to date. */
export declare function texoDateRangePresets(today?: Date): {
    label: string;
    value: [string, string];
}[];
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
}
/** Date range input with quick picks, for page toolbars and filter bars. */
export declare function TexoDateRangePicker({ value, onChange, label, today, minDate, maxDate, clearable, }: TexoDateRangePickerProps): import("react").JSX.Element;
/** True when `date` (`YYYY-MM-DD` or ISO) falls inside the range (ends inclusive, null = open). */
export declare function inTexoDateRange(date: string | null | undefined, [from, to]: TexoDateRange): boolean;
//# sourceMappingURL=texo-date-range.d.ts.map