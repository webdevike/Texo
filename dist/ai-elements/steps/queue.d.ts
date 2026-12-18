import type { ReactNode } from 'react';
/** Where a todo stands: not started, being worked on, or finished. */
export type TexoQueueItemStatus = 'pending' | 'running' | 'done';
/** One todo in the agent's list. */
export interface TexoQueueItem {
    /** Stable key, passed back to `onRemove` and `onRunNow`. */
    id: string;
    /** What to do ("Flag T-03's double fill on Dec 11"). Plain text also names the item's buttons for screen readers. */
    title: ReactNode;
    /** `pending`, `running` (in progress) or `done`. */
    status: TexoQueueItemStatus;
    /** Detail shown when the todo expands. */
    description?: ReactNode;
}
export interface TexoQueueProps {
    /** The whole list; each item lands in "to do" or "completed" by its status. */
    items: TexoQueueItem[];
    /** The chat is still streaming; when `false` the item in progress stops spinning. Default `true`. */
    streaming?: boolean;
    /** Shows a remove button on each open todo and calls this with its id. */
    onRemove?: (id: string) => void;
    /** Shows a run-now button on each pending todo and calls this with its id. */
    onRunNow?: (id: string) => void;
    /** Start with the completed todos showing; the open todos always start expanded. */
    completedDefaultOpen?: boolean;
}
/** The agent's todo list, split into what is left and what is done, with counts. */
export declare function TexoQueue({ items, streaming, onRemove, onRunNow, completedDefaultOpen, }: TexoQueueProps): import("react").JSX.Element;
//# sourceMappingURL=queue.d.ts.map