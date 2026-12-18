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

export type TexoToolState =
  | 'input-streaming'
  | 'input-available'
  | 'approval-requested'
  | 'approval-responded'
  | 'output-available'
  | 'output-error'
  | 'output-denied';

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
  approval?: { id: string; approved?: boolean; reason?: string };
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
export type TexoUIMessageAnyPart =
  | TexoTextPart
  | TexoReasoningPart
  | TexoToolPart
  | TexoSourceUrlPart
  | TexoSourceDocumentPart
  | TexoFilePart
  | TexoUIMessagePart;

export interface TexoUIMessage {
  id: string;
  role: 'system' | 'user' | 'assistant';
  parts: readonly TexoUIMessageAnyPart[];
}

export const isTextPart = (part: TexoUIMessagePart): part is TexoTextPart =>
  part.type === 'text';
export const isReasoningPart = (
  part: TexoUIMessagePart,
): part is TexoReasoningPart => part.type === 'reasoning';
export const isToolPart = (part: TexoUIMessagePart): part is TexoToolPart =>
  part.type.startsWith('tool-') || part.type === 'dynamic-tool';
export const isSourceUrlPart = (
  part: TexoUIMessagePart,
): part is TexoSourceUrlPart => part.type === 'source-url';
export const isSourceDocumentPart = (
  part: TexoUIMessagePart,
): part is TexoSourceDocumentPart => part.type === 'source-document';
export const isFilePart = (part: TexoUIMessagePart): part is TexoFilePart =>
  part.type === 'file';

/** The message's text parts joined, e.g. to copy a reply. */
export function getTexoMessageText(message: TexoUIMessage): string {
  return message.parts
    .filter(isTextPart)
    .map((p) => p.text)
    .join('\n\n');
}

/** `tool-runCommand` -> `runCommand`; a dynamic tool -> its `toolName`. */
export function getTexoToolName(part: TexoToolPart): string {
  return part.type === 'dynamic-tool'
    ? (part.toolName ?? 'tool')
    : part.type.slice('tool-'.length);
}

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
export function getTexoToolStatus(
  part: TexoToolPart,
  streaming: boolean,
  clientSide = false,
): TexoToolStatus {
  switch (part.state) {
    case 'approval-requested':
      return { status: 'pending', verb: 'Waiting to run', needsApproval: true };
    case 'approval-responded':
      return part.approval?.approved
        ? { status: 'running', verb: 'Running', needsApproval: false }
        : { status: 'done', verb: 'Denied', needsApproval: false };
    case 'output-available':
      return { status: 'done', verb: 'Ran', needsApproval: false };
    case 'output-error':
      return { status: 'error', verb: 'Failed to run', needsApproval: false };
    case 'output-denied':
      return { status: 'done', verb: 'Denied', needsApproval: false };
    default:
      if (streaming)
        return { status: 'running', verb: 'Running', needsApproval: false };
      return clientSide
        ? { status: 'pending', verb: 'Waiting to run', needsApproval: false }
        : { status: 'error', verb: 'Failed to run', needsApproval: false };
  }
}

/** A run of message parts rendered together: text as markdown, agent steps as one trace, sources as one list. */
export type TexoMessageSegment =
  | { kind: 'text'; part: TexoTextPart; index: number }
  | {
      kind: 'steps';
      parts: (TexoReasoningPart | TexoToolPart)[];
      index: number;
    }
  | {
      kind: 'sources';
      parts: (TexoSourceUrlPart | TexoSourceDocumentPart)[];
      index: number;
    }
  | { kind: 'files'; parts: TexoFilePart[]; index: number };

/**
 * Groups a message's parts in order for rendering: consecutive reasoning and tool parts form one
 * trace, consecutive files one attachment row; sources are collected into one list after the rest.
 * Parts Texo does not render are skipped. `index` is the first part's position (a stable key).
 */
export function groupTexoMessageParts(
  message: TexoUIMessage,
): TexoMessageSegment[] {
  const segments: TexoMessageSegment[] = [];
  const sources: (TexoSourceUrlPart | TexoSourceDocumentPart)[] = [];
  let sourcesIndex = -1;
  message.parts.forEach((part, index) => {
    const last = segments.at(-1);
    if (isTextPart(part)) {
      if (part.text.trim()) segments.push({ kind: 'text', part, index });
    } else if (isReasoningPart(part) || isToolPart(part)) {
      if (last?.kind === 'steps') last.parts.push(part);
      else segments.push({ kind: 'steps', parts: [part], index });
    } else if (isFilePart(part)) {
      if (last?.kind === 'files') last.parts.push(part);
      else segments.push({ kind: 'files', parts: [part], index });
    } else if (isSourceUrlPart(part) || isSourceDocumentPart(part)) {
      if (sourcesIndex < 0) sourcesIndex = index;
      sources.push(part);
    }
  });
  if (sources.length)
    segments.push({ kind: 'sources', parts: sources, index: sourcesIndex });
  return segments;
}
