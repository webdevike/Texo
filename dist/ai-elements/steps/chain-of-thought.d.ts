import { type ReactNode } from 'react';
import { type TexoTraceStatus } from '../trace';
/** A search result a step found, shown as a badge with its hostname. */
export interface TexoChainOfThoughtResult {
    /** The result's address; the badge shows its hostname. */
    url: string;
    /** The page title, shown on hover. */
    title?: string;
}
/** One step in a chain of thought. */
export interface TexoChainOfThoughtStep {
    /** Stable key. */
    id: string;
    /** What the step did, in the tense of its status ("Searched supplier price notices"). */
    title: ReactNode;
    /** Default `done`. */
    status?: TexoTraceStatus;
    /** A Tabler icon at size 16; defaults to a status circle. */
    icon?: ReactNode;
    /** Secondary text after the title: a count or a duration. */
    description?: ReactNode;
    /** Search results, shown as hostname badges when the step expands. */
    results?: TexoChainOfThoughtResult[];
    /** An image the step looked at or made, shown when the step expands. */
    image?: {
        src: string;
        alt: string;
        caption?: ReactNode;
    };
    /** Opens the source in a new tab. */
    href?: string;
    /** Free detail shown when the step expands, after results and image. */
    detail?: ReactNode;
    /** Start with the detail showing. */
    defaultOpen?: boolean;
}
export interface TexoChainOfThoughtProps {
    /** The steps the agent took, in order. */
    steps?: TexoChainOfThoughtStep[];
    /** Extra steps after `steps` (`TexoTraceStep`, `TexoTool`, `TexoReasoning`). */
    children?: ReactNode;
    /** The summary line; defaults to "Researching" while it runs and "Researched in N steps" after. */
    title?: ReactNode;
    /** The agent is still working (steps stream and the reply has not started); defaults to any step running. */
    streaming?: boolean;
    /** A Tabler icon at size 16 for the summary once it is done. */
    icon?: ReactNode;
    /** Controlled expanded state; when omitted the summary opens while it runs and closes after, unless the reader toggled it. */
    open?: boolean;
    /** Start expanded or collapsed regardless of streaming. */
    defaultOpen?: boolean;
    /** Called when the reader opens or closes the summary. */
    onOpenChange?: (open: boolean) => void;
}
/** A summary line ("Researched in 3 steps") that expands into the steps the agent took to answer. */
export declare function TexoChainOfThought({ steps, children, title, streaming, icon, open, defaultOpen, onOpenChange, }: TexoChainOfThoughtProps): import("react").JSX.Element;
//# sourceMappingURL=chain-of-thought.d.ts.map