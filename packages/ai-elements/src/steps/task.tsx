// Adapted from shadcn/ui AI Elements Task (https://ui.shadcn.com/docs/ai-elements/base/task), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconListSearch } from '@tabler/icons-react';
import { BaseBadge, BaseText } from '@texo/ui';
import type { ReactNode } from 'react';

import { TexoTrace, TexoTraceStep, type TexoTraceStatus } from '../trace';
import { rollupStatus, useAutoOpen } from './shared';

/** One step the agent took inside a task: a search, a read, an edit. */
export interface TexoTaskItem {
  /** Stable key. */
  id: string;
  /** What the step did, in the tense of its status ("Searched invoices for Acme Supply"). */
  title: ReactNode;
  /** A Tabler icon at size 16 for the kind of step (`IconSearch`, `IconFileText`). */
  icon?: ReactNode;
  /** Default `done`. */
  status?: TexoTraceStatus;
  /** A file the step touched, shown as a badge after the title. */
  file?: string;
  /** Secondary text after the title: a count or a duration. */
  description?: ReactNode;
  /** Opens the file or result in a new tab. */
  href?: string;
  /** Detail shown when the step expands. */
  detail?: ReactNode;
}

export interface TexoTaskProps {
  /** The task, in the tense of its status ("Checking Acme Supply invoices", "Checked Acme Supply invoices"). */
  title: ReactNode;
  /** The steps so far, in order. */
  items?: TexoTaskItem[];
  /** Extra steps after `items` (`TexoTraceStep`, `TexoTool`). */
  children?: ReactNode;
  /** The task's status; when omitted it follows the steps (running while one runs, failed when one failed). */
  status?: TexoTraceStatus;
  /** A Tabler icon at size 16 for the header. */
  icon?: ReactNode;
  /** Secondary text after the title, such as the step count. */
  description?: ReactNode;
  /** Controlled expanded state; when omitted the task opens while it runs and closes when done, unless the reader toggled it. */
  open?: boolean;
  /** Start expanded or collapsed regardless of status. */
  defaultOpen?: boolean;
  /** Called when the reader opens or closes the task. */
  onOpenChange?: (open: boolean) => void;
}

/** A piece of work the agent is doing, with each step it takes listed under it as it takes it. */
export function TexoTask({
  title,
  items = [],
  children,
  status: statusProp,
  icon,
  description,
  open,
  defaultOpen,
  onOpenChange,
}: TexoTaskProps) {
  const status =
    statusProp ?? rollupStatus(items.map((item) => item.status ?? 'done'));
  const [opened, setOpened] = useAutoOpen(
    status === 'running',
    open,
    defaultOpen,
    onOpenChange,
  );
  return (
    <TexoTraceStep
      title={title}
      icon={icon ?? <IconListSearch size={16} />}
      description={description}
      status={status}
      open={opened}
      onOpenChange={setOpened}
    >
      <TexoTrace>
        {items.map((item) => (
          <TexoTraceStep
            key={item.id}
            title={
              item.file ? (
                <>
                  {item.title}{' '}
                  <BaseBadge
                    component="span"
                    variant="default"
                    size="sm"
                    radius="sm"
                    ff="monospace"
                  >
                    {item.file}
                  </BaseBadge>
                </>
              ) : (
                item.title
              )
            }
            icon={item.icon}
            status={item.status}
            description={item.description}
            href={item.href}
          >
            {item.detail !== undefined && (
              <BaseText component="div" size="sm" c="dimmed">
                {item.detail}
              </BaseText>
            )}
          </TexoTraceStep>
        ))}
        {children}
      </TexoTrace>
    </TexoTraceStep>
  );
}
