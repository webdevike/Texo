// Adapted from shadcn/ui AI Elements Subagent (https://ui.shadcn.com/docs/ai-elements/base/subagent), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconRobot } from '@tabler/icons-react';
import { TexoStreamingMarkdown } from '@texo/markdown';
import { BaseBadge, BaseGroup, BaseStack, BaseText } from '@texo/ui';
import { Children, type ReactNode } from 'react';

import { TexoTrace, TexoTraceStep, type TexoTraceStatus } from '../trace';
import type { TexoToolPart } from '../ui-message';
import { formatSeconds, RUN_VERBS, useAutoOpen } from './shared';
import { TexoTool } from './tool';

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
export function TexoSubagent({
  name,
  status = 'done',
  title,
  task,
  duration,
  model,
  tools,
  parts = [],
  children,
  result,
  icon,
  open,
  defaultOpen,
  onOpenChange,
}: TexoSubagentProps) {
  const running = status === 'running';
  const [opened, setOpened] = useAutoOpen(
    running,
    open,
    defaultOpen,
    onOpenChange,
  );
  const hasCalls = parts.length > 0 || Children.toArray(children).length > 0;
  const hasBadges = !!model || (tools?.length ?? 0) > 0;
  const hasDetail = hasBadges || task !== undefined || hasCalls || !!result;
  return (
    <TexoTraceStep
      title={title ?? `${RUN_VERBS[status]} ${name}`}
      icon={icon ?? <IconRobot size={16} />}
      description={
        typeof duration === 'number' ? formatSeconds(duration) : duration
      }
      status={status}
      open={opened}
      onOpenChange={setOpened}
    >
      {hasDetail && (
        <BaseStack gap="sm">
          {hasBadges && (
            <BaseGroup gap="2xs">
              {model && (
                <BaseBadge variant="light" color="gray" size="sm" radius="sm">
                  {model}
                </BaseBadge>
              )}
              {tools?.map((tool) => (
                <BaseBadge
                  key={tool}
                  variant="default"
                  size="sm"
                  radius="sm"
                  ff="monospace"
                >
                  {tool}
                </BaseBadge>
              ))}
            </BaseGroup>
          )}
          {task !== undefined && (
            <BaseText component="div" size="sm">
              {task}
            </BaseText>
          )}
          {hasCalls && (
            <TexoTrace>
              {parts.map((part) => (
                <TexoTool
                  key={part.toolCallId}
                  part={part}
                  streaming={running}
                />
              ))}
              {children}
            </TexoTrace>
          )}
          {result && (
            <TexoStreamingMarkdown streaming={running}>
              {result}
            </TexoStreamingMarkdown>
          )}
        </BaseStack>
      )}
    </TexoTraceStep>
  );
}
