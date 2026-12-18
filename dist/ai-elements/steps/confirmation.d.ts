import type { ReactNode } from 'react';
import { type TexoToolPart } from '../ui-message';
/** Where an approval stands: waiting for an answer, approved or denied. */
export type TexoConfirmationState = 'requested' | 'approved' | 'denied';
/** The answer to pass to the AI SDK's `addToolApprovalResponse`. */
export interface TexoApprovalResponse {
    /** The approval id (`part.approval.id`). */
    id: string;
    /** Whether the person approved the call. */
    approved: boolean;
}
export interface TexoConfirmationProps {
    /** The question, naming exactly what will run ("Email the overspend report to 3 suppliers?"); with `part`, defaults to "Run <tool>?". */
    title?: ReactNode;
    /** Details under the question: what the call will touch, or why the agent wants to run it. */
    description?: ReactNode;
    /** A Tabler icon at size 18 for the kind of action (`IconMail`, `IconTerminal`). */
    icon?: ReactNode;
    /** An AI SDK tool part: `approval-requested` asks, and a responded, denied or finished part shows the answer. */
    part?: TexoToolPart;
    /** The answer when there is no `part` (controlled); uncontrolled it starts as `requested` and follows the buttons. */
    state?: TexoConfirmationState;
    /** Why the call was denied, shown with the answer; read from `part.approval.reason` when omitted. */
    reason?: ReactNode;
    /** Called when the person approves. */
    onApprove?: () => void;
    /** Called when the person denies. */
    onDeny?: () => void;
    /** Called with `{ id, approved }` for a `part`; pass the AI SDK's `addToolApprovalResponse` straight in. */
    onRespond?: (response: TexoApprovalResponse) => void;
    /** Label of the approve button; default "Approve". */
    approveLabel?: string;
    /** Label of the deny button; default "Deny". */
    denyLabel?: string;
}
/** Asks the person to approve or deny a tool call before it runs, then shows the answer. */
export declare function TexoConfirmation({ title, description, icon, part, state, reason, onApprove, onDeny, onRespond, approveLabel, denyLabel, }: TexoConfirmationProps): import("react").JSX.Element;
//# sourceMappingURL=confirmation.d.ts.map