// Adapted from shadcn/ui AI Elements Queue (https://ui.shadcn.com/docs/ai-elements/base/queue), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import {
  IconChecklist,
  IconListDetails,
  IconPlayerPlay,
  IconTrash,
} from '@tabler/icons-react';
import {
  BaseActionIcon,
  BaseBox,
  BaseGroup,
  BaseText,
  BaseTooltip,
} from '@texo/ui';
import type { ReactNode } from 'react';

import { TexoTrace, TexoTraceStep } from '../trace';
import { statusIcon } from './shared';
import classes from './steps.module.css';

/** Where a todo stands: not started, being worked on, or finished. */
export type TexoQueueItemStatus = 'pending' | 'running' | 'done';

/** One todo in the agent's list. */
export interface TexoQueueItem {
  /** Stable key, passed back to `onRemove` and `onRunNow`. */
  id: string;
  /** What to do ("Flag T-03's double fill on Dec 11"). Plain text also names the item's buttons for screen readers. */
  title: ReactNode;
  /** `pending`, `running` (in progress) or `done`. */
  status: TexoQueueItemStatus;
  /** Detail shown when the todo expands. */
  description?: ReactNode;
}

export interface TexoQueueProps {
  /** The whole list; each item lands in "to do" or "completed" by its status. */
  items: TexoQueueItem[];
  /** The chat is still streaming; when `false` the item in progress stops spinning. Default `true`. */
  streaming?: boolean;
  /** Shows a remove button on each open todo and calls this with its id. */
  onRemove?: (id: string) => void;
  /** Shows a run-now button on each pending todo and calls this with its id. */
  onRunNow?: (id: string) => void;
  /** Start with the completed todos showing; the open todos always start expanded. */
  completedDefaultOpen?: boolean;
}

/** The agent's todo list, split into what is left and what is done, with counts. */
export function TexoQueue({
  items,
  streaming = true,
  onRemove,
  onRunNow,
  completedDefaultOpen = false,
}: TexoQueueProps) {
  const open = items.filter((item) => item.status !== 'done');
  const done = items.filter((item) => item.status === 'done');
  const line = (item: TexoQueueItem) => {
    const status =
      item.status === 'running' && !streaming ? 'done' : item.status;
    const step = (
      <TexoTraceStep
        title={item.title}
        icon={statusIcon(item.status)}
        status={status}
      >
        {item.description !== undefined && (
          <BaseText component="div" size="sm" c="dimmed">
            {item.description}
          </BaseText>
        )}
      </TexoTraceStep>
    );
    const runNow = onRunNow && item.status === 'pending';
    const remove = onRemove && item.status !== 'done';
    if (!runNow && !remove) return <BaseBox key={item.id}>{step}</BaseBox>;
    const name = typeof item.title === 'string' ? `: ${item.title}` : '';
    return (
      <BaseGroup
        key={item.id}
        gap="2xs"
        wrap="nowrap"
        align="flex-start"
        className={classes.row}
      >
        <BaseBox className={classes.rowStep}>{step}</BaseBox>
        <BaseGroup gap={0} wrap="nowrap" className={classes.rowActions}>
          {runNow && (
            <BaseTooltip label="Run now" withArrow>
              <BaseActionIcon
                variant="subtle"
                color="gray"
                size="calc(var(--mantine-spacing-md) * 1.5)"
                aria-label={`Run now${name}`}
                onClick={() => onRunNow(item.id)}
              >
                <IconPlayerPlay size={16} />
              </BaseActionIcon>
            </BaseTooltip>
          )}
          {remove && (
            <BaseTooltip label="Remove" withArrow>
              <BaseActionIcon
                variant="subtle"
                color="gray"
                size="calc(var(--mantine-spacing-md) * 1.5)"
                aria-label={`Remove${name}`}
                onClick={() => onRemove(item.id)}
              >
                <IconTrash size={16} />
              </BaseActionIcon>
            </BaseTooltip>
          )}
        </BaseGroup>
      </BaseGroup>
    );
  };
  return (
    <TexoTrace>
      {open.length > 0 && (
        <TexoTraceStep
          title={`${open.length} to do`}
          icon={<IconListDetails size={16} />}
          defaultOpen
        >
          <TexoTrace>{open.map(line)}</TexoTrace>
        </TexoTraceStep>
      )}
      {done.length > 0 && (
        <TexoTraceStep
          title={`${done.length} completed`}
          icon={<IconChecklist size={16} />}
          defaultOpen={completedDefaultOpen}
        >
          <TexoTrace>{done.map(line)}</TexoTrace>
        </TexoTraceStep>
      )}
    </TexoTrace>
  );
}
