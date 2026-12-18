import { type ReactNode } from 'react';
import { type TexoFilter, type TexoFilterField } from '../texo-filter-bar';
import { type TexoFormat, type TexoFormatOptions } from './format';
import { type TexoDateRange } from './texo-date-range';
export type TexoTableRowId = string | number;
export interface TexoTableViewColumn<T> {
    /** Field of the row to show, sort and search on. */
    key: Extract<keyof T, string>;
    label: ReactNode;
    /** How to show the value (default `text`; numbers right-align). */
    format?: TexoFormat;
    formatOptions?: TexoFormatOptions;
    /** Custom cell content; sorting still uses the raw `key` value. */
    render?: (row: T) => ReactNode;
    /** Default: first column left, numeric formats right, others left. */
    align?: 'left' | 'center' | 'right';
    /** Default true. */
    sortable?: boolean;
    /** CSS width of the column (`'8rem'`, `'20%'`). */
    width?: string;
}
export interface TexoTableViewProps<T extends {
    id: TexoTableRowId;
}> {
    rows: readonly T[];
    columns: readonly TexoTableViewColumn<T>[];
    /** Search box over these keys (`true` = every column). */
    search?: boolean | readonly Extract<keyof T, string>[];
    /** Filter chips over these fields (see TexoFilterBar). */
    filters?: readonly TexoFilterField[];
    /** A `YYYY-MM-DD` field: adds a date range picker that filters on it. */
    dateKey?: Extract<keyof T, string>;
    /** Initial date range for `dateKey`. */
    defaultDateRange?: TexoDateRange;
    /** Date range presets count back from this day (use the latest date in the data). */
    today?: Date;
    /** Initial sort. */
    defaultSort?: {
        key: Extract<keyof T, string>;
        direction: 'asc' | 'desc';
    };
    /** Rows per page (default 10). */
    pageSize?: number;
    onRowClick?: (row: T) => void;
    /** Highlights the open row (e.g. the one shown in a detail panel). */
    activeId?: TexoTableRowId | null;
    /** Singular noun for the count ("invoice"). */
    noun?: string;
    /** Right side of the toolbar (an Export or New button). */
    actions?: ReactNode;
    loading?: boolean;
    error?: unknown;
    onRetry?: () => void;
    emptyTitle?: ReactNode;
    emptyDescription?: ReactNode;
    /** Accessible table name. */
    caption?: string;
}
/** Rows that pass every filter chip (client-side version of TexoFilterBar's semantics). */
export declare function applyTexoFilters<T>(rows: readonly T[], filters: readonly TexoFilter[]): T[];
/**
 * A complete table for a page: search, filter chips, a date range, sortable headers, formatted
 * cells, pagination, and loading, error and empty states. Sits on its own bordered surface.
 */
export declare function TexoTableView<T extends {
    id: TexoTableRowId;
}>({ rows, columns, search, filters: filterFields, dateKey, defaultDateRange, today, defaultSort, pageSize, onRowClick, activeId, noun, actions, loading, error, onRetry, emptyTitle, emptyDescription, caption, }: TexoTableViewProps<T>): import("react").JSX.Element;
//# sourceMappingURL=texo-table-view.d.ts.map