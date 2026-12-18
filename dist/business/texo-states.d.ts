import type { ReactNode } from 'react';
export interface TexoEmptyStateProps {
    title: ReactNode;
    /** Why it is empty and what to do ("No invoices in this range. Widen the dates."). */
    description?: ReactNode;
    /** A Tabler icon element; defaults to an inbox. */
    icon?: ReactNode;
    /** One button that fixes it (clear filters, create the first record). */
    action?: ReactNode;
}
/** Nothing to show: says why and offers the one next step. */
export declare function TexoEmptyState({ title, description, icon, action, }: TexoEmptyStateProps): import("react").JSX.Element;
export interface TexoLoadingStateProps {
    /** Skeleton rows to show (default 4). Match the shape of what is loading. */
    rows?: number;
    /** Accessible label for screen readers. */
    label?: string;
}
/** Placeholder lines while data loads; keeps the layout from jumping. */
export declare function TexoLoadingState({ rows, label, }: TexoLoadingStateProps): import("react").JSX.Element;
export interface TexoErrorStateProps {
    title?: ReactNode;
    /** The error (an Error, a message string, or anything with a message). */
    error: unknown;
    /** Shows a Retry button. */
    onRetry?: () => void;
}
/** A failed load: what failed, the reason, and a retry when one makes sense. */
export declare function TexoErrorState({ title, error, onRetry, }: TexoErrorStateProps): import("react").JSX.Element;
export interface TexoAsyncProps {
    loading?: boolean;
    error?: unknown;
    /** True when loaded without error but there is nothing to show. */
    empty?: boolean;
    emptyTitle?: ReactNode;
    emptyDescription?: ReactNode;
    emptyAction?: ReactNode;
    onRetry?: () => void;
    /** Skeleton rows while loading. */
    rows?: number;
    children: ReactNode;
}
/**
 * Picks the right state for data from a hook (`{data, loading, error}`): loading skeleton, error
 * with retry, empty state, or the content. Wrap every data-driven block in one.
 */
export declare function TexoAsync({ loading, error, empty, emptyTitle, emptyDescription, emptyAction, onRetry, rows, children, }: TexoAsyncProps): import("react").JSX.Element;
//# sourceMappingURL=texo-states.d.ts.map