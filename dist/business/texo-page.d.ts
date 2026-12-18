import type { ReactNode } from 'react';
export interface TexoPageShellProps {
    /** What the page is about, as the user would say it ("Invoice review"). */
    title: ReactNode;
    /** One short sentence under the title: scope, period or data source. */
    description?: ReactNode;
    /** Primary actions, right of the title (a button or two). */
    actions?: ReactNode;
    /** A row under the header for page-wide controls: date range, filters, tabs. */
    toolbar?: ReactNode;
    children: ReactNode;
}
/**
 * The page shell every screen starts from: title and description as one unit, actions on the
 * right, an optional toolbar, then the sections. Spacing comes from the density token.
 */
export declare function TexoPageShell({ title, description, actions, toolbar, children, }: TexoPageShellProps): import("react").JSX.Element;
export interface TexoSectionProps {
    title?: ReactNode;
    description?: ReactNode;
    /** Small controls right of the title (a segmented control, a link). */
    actions?: ReactNode;
    /**
     * `bordered` (default) puts the content on one bordered surface; `plain` leaves it on the page
     * (for a table or KPI row that already draws its own surface).
     */
    variant?: 'bordered' | 'plain';
    /** Remove the surface padding, e.g. for an edge-to-edge table. */
    flush?: boolean;
    children: ReactNode;
}
/** A titled block of a page: one chart, one table, one list. Use instead of stacking loose cards. */
export declare function TexoSection({ title, description, actions, variant, flush, children, }: TexoSectionProps): import("react").JSX.Element;
//# sourceMappingURL=texo-page.d.ts.map