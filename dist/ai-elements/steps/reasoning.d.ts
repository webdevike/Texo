import { type ReactNode } from 'react';
import type { TexoReasoningPart } from '../ui-message';
export interface TexoReasoningProps {
    /** The thinking so far, as markdown; pass the whole text on every update while it streams. */
    text?: string;
    /** An AI SDK `reasoning` part, used for `text` and for `streaming` when those are not set. */
    part?: TexoReasoningPart;
    /** The model is still thinking: the line reads "Thinking", spins and opens; with `part`, a part that is not streaming overrides it. */
    streaming?: boolean;
    /** How long it thought, in seconds; when omitted it is measured from when `streaming` turned on to when it turned off. */
    duration?: number;
    /** A Tabler icon at size 16 shown once it finished thinking. */
    icon?: ReactNode;
    /** Controlled expanded state; when omitted the line opens while it streams and closes after, unless the reader toggled it. */
    open?: boolean;
    /** Start expanded or collapsed regardless of streaming. */
    defaultOpen?: boolean;
    /** Called when the reader opens or closes the thinking. */
    onOpenChange?: (open: boolean) => void;
}
/** The agent's thinking as it streams: "Thinking" and open while the model thinks, "Thought for 5s" after. */
export declare function TexoReasoning({ text, part, streaming, duration, icon, open, defaultOpen, onOpenChange, }: TexoReasoningProps): import("react").JSX.Element;
//# sourceMappingURL=reasoning.d.ts.map