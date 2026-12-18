import type { ReactNode } from 'react';
import { type TexoTraceStatus } from '../trace';
/** One step of a plan. */
export interface TexoPlanStep {
    /** Stable key. */
    id: string;
    /** What the step does ("Pull orders for Dec 8 to Dec 14"). */
    title: ReactNode;
    /** `done`, `running` (the step in progress), `pending` (not started) or `error`. */
    status: TexoTraceStatus;
    /** Detail shown when the step expands: why it is needed, what it found. */
    description?: ReactNode;
}
export interface TexoPlanProps {
    /** What the plan is for ("Audit December invoices"). */
    title: ReactNode;
    /** Context shown above the steps when the plan is open. */
    description?: ReactNode;
    /** The steps in order, each with its status. */
    steps: TexoPlanStep[];
    /** The agent is still writing or working the plan: the header spins even between steps. */
    streaming?: boolean;
    /** A Tabler icon at size 16 for the header. */
    icon?: ReactNode;
    /** Start with the steps showing; default `true`. */
    defaultOpen?: boolean;
    /** Controlled expanded state, with `onOpenChange`. */
    open?: boolean;
    /** Called when the reader opens or closes the plan. */
    onOpenChange?: (open: boolean) => void;
}
/** The steps the agent plans to take and how far it got: a header with "3 of 5 done" over a checklist. */
export declare function TexoPlan({ title, description, steps, streaming, icon, defaultOpen, open, onOpenChange, }: TexoPlanProps): import("react").JSX.Element;
//# sourceMappingURL=plan.d.ts.map