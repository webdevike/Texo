import type { ReactNode } from 'react';
/**
 * Where a step stands. `done` (default): work that finished ("Ran pnpm install"). `running`: work
 * in progress, title in the present tense ("Running pnpm build"). `error`: work that failed, said
 * in the title ("Failed to run pnpm lint"). `pending`: work not started yet ("Run pnpm test").
 */
export type TexoTraceStatus = 'done' | 'running' | 'error' | 'pending';
export interface TexoTraceProps {
    /** `TexoTraceStep`s, or patterns built on them (`TexoTool`, `TexoReasoning`, ...). */
    children: ReactNode;
}
/** The steps an agent took in one turn, one line each. */
export declare function TexoTrace({ children }: TexoTraceProps): import("react").JSX.Element;
export interface TexoTraceStepProps {
    /** What the step did, in the tense of its status ("Ran git status", "Running tests"). */
    title: ReactNode;
    /** A Tabler icon at size 16 (`<IconTerminal size={16} />`). Replaced by a spinner while running. */
    icon?: ReactNode;
    /** Secondary text after the title: a duration, a count, a diff stat. Never truncated. */
    description?: ReactNode;
    /** Default `done`. */
    status?: TexoTraceStatus;
    /** Detail shown when the line is expanded: output, nested steps, text. Makes the line a toggle. */
    children?: ReactNode;
    /** Start expanded. */
    defaultOpen?: boolean;
    /** Controlled expanded state, with `onOpenChange`. Pass `open ?? running` to open a step while it streams. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Makes the line a link that opens in a new tab (a source, a commit, a file). */
    href?: string;
}
/**
 * One step an agent took: an icon, a title, an optional description, and detail that expands.
 * Every agent step (reasoning, tool calls, plan and queue items, tasks, sources) has this shape.
 */
export declare function TexoTraceStep({ title, icon, description, status, children, defaultOpen, open, onOpenChange, href, }: TexoTraceStepProps): import("react").JSX.Element;
//# sourceMappingURL=trace.d.ts.map