// Adapted from shadcn/ui AI Elements Tool (https://ui.shadcn.com/docs/ai-elements/base/tool), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconTool } from '@tabler/icons-react';
import { TexoCodeBlock } from '@texo/markdown';
import { BaseStack, BaseText } from '@texo/ui';
import type { ReactNode } from 'react';

import { TexoTraceStep, type TexoTraceStatus } from '../trace';
import {
  getTexoToolName,
  getTexoToolStatus,
  type TexoToolPart,
} from '../ui-message';
import { RUN_VERBS } from './shared';

export interface TexoToolTitleInfo {
  /** "Running", "Ran", "Failed to run", "Denied" or "Waiting to run". */
  verb: string;
  /** The tool name (`searchFillups`). */
  name: string;
  /** The line status. */
  status: TexoTraceStatus;
  /** The call's input, to name what it acted on ("Ran the report for Dec 8"). */
  input: unknown;
}

export interface TexoToolProps {
  /** The tool name (`searchFillups`); read from `part` when omitted. */
  name?: string;
  /** An AI SDK tool part (`tool-<name>` or `dynamic-tool`): its state sets the status and verb, and its input, output and error fill the detail. */
  part?: TexoToolPart;
  /** The chat is still streaming (`status === 'streaming' || status === 'submitted'`); with `part`, a call without output after the stream stopped reads as failed. */
  streaming?: boolean;
  /** The tool runs in the browser: a call without output after the stream stopped waits for `addToolOutput` instead of failing. */
  clientSide?: boolean;
  /** Where the call stands when there is no `part`; default `done`. */
  status?: TexoTraceStatus;
  /** The whole title, replacing the default verb plus name ("Ran searchFillups"). */
  title?: ReactNode;
  /** Builds the title from the verb, name, status and input, so the title follows the state ("Ran the overspend report"). */
  formatTitle?: (info: TexoToolTitleInfo) => ReactNode;
  /** A Tabler icon at size 16 for the kind of tool (`IconSearch`, `IconTerminal`). */
  icon?: ReactNode;
  /** Secondary text after the title: a duration or a result count. */
  description?: ReactNode;
  /** What the tool was called with, shown as JSON once the call finished. */
  input?: unknown;
  /** What the tool returned: a string shows as text, anything else as JSON. */
  output?: unknown;
  /** Why the call failed, shown in place of the output. */
  errorText?: string;
  /** Custom detail shown when the line expands, replacing the input and output blocks. */
  children?: ReactNode;
  /** Start expanded once there is output. */
  defaultOpen?: boolean;
  /** Controlled expanded state, with `onOpenChange`. */
  open?: boolean;
  /** Called when the reader opens or closes the detail. */
  onOpenChange?: (open: boolean) => void;
}

/** One tool call from input to output: a line while it runs that expands into its input and output once they arrive. */
export function TexoTool({
  name,
  part,
  streaming = false,
  clientSide,
  status: statusProp = 'done',
  title,
  formatTitle,
  icon,
  description,
  input,
  output,
  errorText,
  children,
  defaultOpen,
  open,
  onOpenChange,
}: TexoToolProps) {
  const fromPart = part
    ? getTexoToolStatus(part, streaming, clientSide)
    : undefined;
  const status = fromPart?.status ?? statusProp;
  const verb = fromPart?.verb ?? RUN_VERBS[status];
  const toolName = name ?? (part ? getTexoToolName(part) : 'tool');
  const callInput = input ?? part?.input;
  const callOutput =
    output ?? (part?.state === 'output-available' ? part.output : undefined);
  const callError =
    errorText ?? (part?.state === 'output-error' ? part.errorText : undefined);
  const finished = status === 'done' || status === 'error';

  const detail =
    children ??
    (finished && (callOutput !== undefined || callError) ? (
      <BaseStack gap="xs">
        {callInput !== undefined && <Block label="Input" value={callInput} />}
        {callError ? (
          <Block label="Error" value={callError} />
        ) : (
          <Block label="Output" value={callOutput} />
        )}
      </BaseStack>
    ) : undefined);

  return (
    <TexoTraceStep
      title={
        title ??
        formatTitle?.({ verb, name: toolName, status, input: callInput }) ??
        `${verb} ${toolName}`
      }
      icon={icon ?? <IconTool size={16} />}
      description={description}
      status={status}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
    >
      {detail}
    </TexoTraceStep>
  );
}

function Block({ label, value }: { label: string; value: unknown }) {
  const text = typeof value === 'string';
  return (
    <BaseStack gap="2xs">
      <BaseText size="xs" fw={600} c="dimmed">
        {label}
      </BaseText>
      <TexoCodeBlock
        language={text ? 'text' : 'json'}
        code={text ? value : (JSON.stringify(value, null, 2) ?? String(value))}
      />
    </BaseStack>
  );
}
