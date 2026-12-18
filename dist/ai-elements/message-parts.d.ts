import type { ReactNode } from 'react';
import { type TexoApprovalResponse } from './steps';
import { type TexoToolPart, type TexoUIMessage } from './ui-message';
export interface TexoMessagePartsProps {
    /** A `UIMessage` from AI SDK `useChat` (or any message with the same parts). */
    message: TexoUIMessage;
    /** This message is still streaming: `status === 'streaming'` for the last message. */
    streaming?: boolean;
    /** Answers a tool approval; pass AI SDK `addToolApprovalResponse`. */
    onToolApproval?: (response: TexoApprovalResponse) => void;
    /** Renders a tool part yourself (a chart for `tool-getWeather`); return undefined for the default `TexoTool`. */
    renderTool?: (part: TexoToolPart) => ReactNode;
    /** Tools that run in the browser, so a call without output after the stream waits instead of failing. */
    clientTools?: string[];
}
/**
 * Renders a chat message's parts in order with the Texo AI elements: text as streaming markdown,
 * reasoning and tool calls as one trace, tool approvals as confirmations, files as attachments and
 * sources as one list after the reply.
 */
export declare function TexoMessageParts({ message, streaming, onToolApproval, renderTool, clientTools, }: TexoMessagePartsProps): import("react").JSX.Element;
//# sourceMappingURL=message-parts.d.ts.map