/**
 * The parts of an AI SDK `UIMessage` (from `useChat`) that Texo AI elements render, typed
 * structurally: a `UIMessage` from `ai` v5 or later is assignable to `TexoUIMessage`, and nothing
 * here imports `ai`. Narrow parts with the `is*Part` guards.
 */
import type { TexoTraceStatus } from './trace';
export interface TexoTextPart {
    type: 'text';
    text: string;
    state?: 'streaming' | 'done';
}
export interface TexoReasoningPart {
    type: 'reasoning';
    text: string;
    state?: 'streaming' | 'done';
}
export type TexoToolState = 'input-streaming' | 'input-available' | 'approval-requested' | 'approval-responded' | 'output-available' | 'output-error' | 'output-denied';
/** A `tool-<name>` part, or a `dynamic-tool` part (which carries `toolName`). */
export interface TexoToolPart {
    type: string;
    toolName?: string;
    toolCallId: string;
    title?: string;
    state: TexoToolState;
    input?: unknown;
    output?: unknown;
    errorText?: string;
    approval?: {
        id: string;
        approved?: boolean;
        reason?: string;
    };
}
export interface TexoSourceUrlPart {
    type: 'source-url';
    sourceId: string;
    url: string;
    title?: string;
}
export interface TexoSourceDocumentPart {
    type: 'source-document';
    sourceId: string;
    mediaType: string;
    title: string;
    filename?: string;
}
export interface TexoFilePart {
    type: 'file';
    mediaType: string;
    url: string;
    filename?: string;
}
/** Any message part; parts Texo does not render (`step-start`, `data-*`) pass through untouched. */
export interface TexoUIMessagePart {
    type: string;
}
/** A part Texo knows, or any other part (so message literals type-check). */
export type TexoUIMessageAnyPart = TexoTextPart | TexoReasoningPart | TexoToolPart | TexoSourceUrlPart | TexoSourceDocumentPart | TexoFilePart | TexoUIMessagePart;
export interface TexoUIMessage {
    id: string;
    role: 'system' | 'user' | 'assistant';
    parts: readonly TexoUIMessageAnyPart[];
}
export declare const isTextPart: (part: TexoUIMessagePart) => part is TexoTextPart;
export declare const isReasoningPart: (part: TexoUIMessagePart) => part is TexoReasoningPart;
export declare const isToolPart: (part: TexoUIMessagePart) => part is TexoToolPart;
export declare const isSourceUrlPart: (part: TexoUIMessagePart) => part is TexoSourceUrlPart;
export declare const isSourceDocumentPart: (part: TexoUIMessagePart) => part is TexoSourceDocumentPart;
export declare const isFilePart: (part: TexoUIMessagePart) => part is TexoFilePart;
/** The message's text parts joined, e.g. to copy a reply. */
export declare function getTexoMessageText(message: TexoUIMessage): string;
/** `tool-runCommand` -> `runCommand`; a dynamic tool -> its `toolName`. */
export declare function getTexoToolName(part: TexoToolPart): string;
export interface TexoToolStatus {
    /** The trace line status. */
    status: TexoTraceStatus;
    /** The verb that starts the title: "Running", "Ran", "Failed to run", "Denied", "Waiting to run". */
    verb: string;
    /** The call waits for the person to approve or deny it (render a `TexoConfirmation`). */
    needsApproval: boolean;
}
/**
 * How a tool part reads as a trace line, following the AI Elements tool states. `streaming`: the
 * chat is still streaming (`status === 'streaming' || status === 'submitted'`); a call with no
 * output after the stream stopped failed, unless it runs on the client (`clientSide`), where it
 * waits for `addToolOutput`.
 */
export declare function getTexoToolStatus(part: TexoToolPart, streaming: boolean, clientSide?: boolean): TexoToolStatus;
/** A run of message parts rendered together: text as markdown, agent steps as one trace, sources as one list. */
export type TexoMessageSegment = {
    kind: 'text';
    part: TexoTextPart;
    index: number;
} | {
    kind: 'steps';
    parts: (TexoReasoningPart | TexoToolPart)[];
    index: number;
} | {
    kind: 'sources';
    parts: (TexoSourceUrlPart | TexoSourceDocumentPart)[];
    index: number;
} | {
    kind: 'files';
    parts: TexoFilePart[];
    index: number;
};
/**
 * Groups a message's parts in order for rendering: consecutive reasoning and tool parts form one
 * trace, consecutive files one attachment row; sources are collected into one list after the rest.
 * Parts Texo does not render are skipped. `index` is the first part's position (a stable key).
 */
export declare function groupTexoMessageParts(message: TexoUIMessage): TexoMessageSegment[];
//# sourceMappingURL=ui-message.d.ts.map