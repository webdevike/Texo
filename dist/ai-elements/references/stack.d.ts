/** One call in a stack trace. */
export interface TexoStackFrame {
    /** Function name; absent for anonymous code. */
    fn?: string;
    /** File path or URL as the runtime printed it (`<anonymous>`, `native` for code without a file). */
    file: string;
    line?: number;
    column?: number;
    /** Code you do not own (`node_modules`, Node internals, native code, frames without a line). Collapsed by default. */
    internal?: boolean;
}
/** An error and its frames, from `parseTexoStack`. */
export interface TexoParsedStack {
    /** Error class (`TypeError`), when the stack starts with one. */
    name?: string;
    /** Error message, when the stack starts with one; may span lines. */
    message?: string;
    frames: TexoStackFrame[];
}
/** Whether a frame's file is code the app does not own. */
export declare function isTexoInternalFrame(file: string): boolean;
/**
 * Parses a JavaScript stack (`error.stack` from V8, SpiderMonkey or JavaScriptCore) into the error
 * name, message and frames. Lines before the first frame are the header (`TypeError: ...`); lines
 * that are not frames are skipped.
 */
export declare function parseTexoStack(stack: string): TexoParsedStack;
/** A frame as a stack line: `at fn (file:1:2)`. */
export declare function formatTexoStackFrame({ fn, file, line, column, }: TexoStackFrame): string;
//# sourceMappingURL=stack.d.ts.map