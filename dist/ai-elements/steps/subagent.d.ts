import { type ReactNode } from 'react';
import { type TexoTraceStatus } from '../trace';
import type { TexoToolPart } from '../ui-message';
export interface TexoSubagentProps {
    /** The subagent, as the title names it ("the supplier research agent" reads "Ran the supplier research agent"). */
    name: string;
    /** Where the run stands; default `done`. */
    status?: TexoTraceStatus;
    /** The whole title, replacing the default verb plus name. */
    title?: ReactNode;
    /** The task the subagent was given, shown at the top of the detail. */
    task?: ReactNode;
    /** How long it ran: seconds (shown as `48s` or `1m 12s`) or text. */
    duration?: number | string;
    /** The model it ran on, shown as a badge. */
    model?: string;
    /** The tools it may call, shown as badges. */
    tools?: string[];
    /** Its tool calls as AI SDK tool parts (`part.output.parts` of the subagent tool), each rendered as a `TexoTool`. */
    parts?: TexoToolPart[];
    /** Extra tool-call lines after `parts` (`TexoTool`, `TexoTraceStep`). */
    children?: ReactNode;
    /** What it found, as markdown; streams while the run is running. */
    result?: string;
    /** A Tabler icon at size 16 for the header. */
    icon?: ReactNode;
    /** Controlled expanded state; when omitted the run opens while it runs and closes after, unless the reader toggled it. */
    open?: boolean;
    /** Start expanded or collapsed regardless of status. */
    defaultOpen?: boolean;
    /** Called when the reader opens or closes the run. */
    onOpenChange?: (open: boolean) => void;
}
/** A run handed to a subagent: a line naming it, that expands into its task, tool calls and result. */
export declare function TexoSubagent({ name, status, title, task, duration, model, tools, parts, children, result, icon, open, defaultOpen, onOpenChange, }: TexoSubagentProps): import("react").JSX.Element;
//# sourceMappingURL=subagent.d.ts.map