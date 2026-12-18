import { type TexoStackFrame } from './stack';
export interface TexoStackTraceProps {
    /** The stack as printed (`error.stack`, or a failed tool's `errorText`), parsed with `parseTexoStack`. */
    stack?: string;
    /** Frames to show instead of the ones parsed from `stack`. */
    frames?: readonly TexoStackFrame[];
    /** Error class for the header ("TypeError"), instead of the one parsed from `stack`. */
    name?: string;
    /** Error message for the header, instead of the one parsed from `stack`. */
    message?: string;
    /** Link for one of your frames, such as the file at that line in your repository browser; frames without one stay plain lines. */
    getFrameHref?: (frame: TexoStackFrame) => string | undefined;
    /** Start with the frames open. */
    defaultOpen?: boolean;
    /** Controlled open state, with `onOpenChange`. */
    open?: boolean;
    /** Called when the frames open or close. */
    onOpenChange?: (open: boolean) => void;
}
/** A failed tool call as an error line that opens into its stack frames, your own code first. */
export declare function TexoStackTrace({ stack, frames, name, message, getFrameHref, defaultOpen, open, onOpenChange, }: TexoStackTraceProps): import("react").JSX.Element;
//# sourceMappingURL=stack-trace.d.ts.map