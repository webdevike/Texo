import type { ReactNode } from 'react';
import { type TexoFormat, type TexoFormatOptions } from './format';
export interface TexoStatProps {
    /** What is measured ("Total outstanding"). */
    label: ReactNode;
    /** The number (formatted with `format`) or ready-made content. */
    value: number | string | null | undefined;
    format?: TexoFormat;
    formatOptions?: TexoFormatOptions;
    /** Change versus the comparison period as a ratio (0.12 = +12%). */
    delta?: number | null;
    /** Which direction is good news; colors the delta. Default `up`. */
    goodDirection?: 'up' | 'down';
    /** One short line of context ("vs last 30 days", "12 accounts"). */
    description?: ReactNode;
    /** A Tabler icon element, sized 18. */
    icon?: ReactNode;
    loading?: boolean;
}
/** One key number: label, big value, optional change and context. Flat: put stats in a `TexoKpiRow`. */
export declare function TexoStat({ label, value, format, formatOptions, delta, goodDirection, description, icon, loading, }: TexoStatProps): import("react").JSX.Element;
export interface TexoKpiRowProps {
    /** Two to six stats, most important first. */
    items: TexoStatProps[];
    loading?: boolean;
}
/**
 * The headline numbers of a page on ONE bordered surface, separated by hairlines: not a row of
 * floating cards. Wraps to two columns on small screens.
 */
export declare function TexoKpiRow({ items, loading }: TexoKpiRowProps): import("react").JSX.Element;
//# sourceMappingURL=texo-stat.d.ts.map