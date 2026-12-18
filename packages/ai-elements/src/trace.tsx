import { IconArrowUpRight, IconChevronRight } from '@tabler/icons-react';
import {
  BaseBox,
  BaseCollapse,
  BaseGroup,
  BaseLoader,
  BaseStack,
  BaseText,
  BaseUnstyledButton,
  BaseVisuallyHidden,
  useBaseUncontrolled,
} from '@texo/ui';
import type { ReactNode } from 'react';

import classes from './trace.module.css';

/**
 * Where a step stands. `done` (default): work that finished ("Ran pnpm install"). `running`: work
 * in progress, title in the present tense ("Running pnpm build"). `error`: work that failed, said
 * in the title ("Failed to run pnpm lint"). `pending`: work not started yet ("Run pnpm test").
 */
export type TexoTraceStatus = 'done' | 'running' | 'error' | 'pending';

export interface TexoTraceProps {
  /** `TexoTraceStep`s, or patterns built on them (`TexoTool`, `TexoReasoning`, ...). */
  children: ReactNode;
}

/** The steps an agent took in one turn, one line each. */
export function TexoTrace({ children }: TexoTraceProps) {
  return (
    <BaseStack gap="2xs" className={classes.trace} data-trace>
      {children}
    </BaseStack>
  );
}

export interface TexoTraceStepProps {
  /** What the step did, in the tense of its status ("Ran git status", "Running tests"). */
  title: ReactNode;
  /** A Tabler icon at size 16 (`<IconTerminal size={16} />`). Replaced by a spinner while running. */
  icon?: ReactNode;
  /** Secondary text after the title: a duration, a count, a diff stat. Never truncated. */
  description?: ReactNode;
  /** Default `done`. */
  status?: TexoTraceStatus;
  /** Detail shown when the line is expanded: output, nested steps, text. Makes the line a toggle. */
  children?: ReactNode;
  /** Start expanded. */
  defaultOpen?: boolean;
  /** Controlled expanded state, with `onOpenChange`. Pass `open ?? running` to open a step while it streams. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Makes the line a link that opens in a new tab (a source, a commit, a file). */
  href?: string;
}

/**
 * One step an agent took: an icon, a title, an optional description, and detail that expands.
 * Every agent step (reasoning, tool calls, plan and queue items, tasks, sources) has this shape.
 */
export function TexoTraceStep({
  title,
  icon,
  description,
  status = 'done',
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  href,
}: TexoTraceStepProps) {
  const [opened, setOpened] = useBaseUncontrolled({
    value: open,
    defaultValue: defaultOpen,
    finalValue: false,
    onChange: onOpenChange,
  });
  const collapsible =
    children !== undefined && children !== null && children !== false;
  const line = (
    <BaseGroup
      gap="xs"
      wrap="nowrap"
      className={classes.line}
      data-status={status}
    >
      <BaseBox component="span" className={classes.icon} aria-hidden>
        {status === 'running' ? <BaseLoader size={14} /> : icon}
      </BaseBox>
      <BaseText
        component="span"
        size="sm"
        truncate
        className={classes.title}
        title={typeof title === 'string' ? title : undefined}
      >
        {title}
      </BaseText>
      {description !== undefined && (
        <BaseText
          component="span"
          size="sm"
          c="dimmed"
          className={classes.description}
        >
          {description}
        </BaseText>
      )}
      {href && (
        <>
          <BaseVisuallyHidden>(opens in a new tab)</BaseVisuallyHidden>
          <BaseBox component="span" className={classes.icon} aria-hidden>
            <IconArrowUpRight size={16} />
          </BaseBox>
        </>
      )}
      {collapsible && !href && (
        <BaseBox
          component="span"
          className={classes.chevron}
          aria-hidden
          data-open={opened || undefined}
        >
          <IconChevronRight size={16} />
        </BaseBox>
      )}
    </BaseGroup>
  );
  if (href) {
    return (
      <BaseUnstyledButton
        component="a"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes.trigger}
        data-trace-step
      >
        {line}
      </BaseUnstyledButton>
    );
  }
  if (!collapsible) {
    return (
      <BaseBox className={classes.static} data-trace-step>
        {line}
      </BaseBox>
    );
  }
  return (
    <BaseBox data-trace-step>
      <BaseUnstyledButton
        className={classes.trigger}
        aria-expanded={opened}
        onClick={() => setOpened(!opened)}
      >
        {line}
      </BaseUnstyledButton>
      <BaseCollapse expanded={opened}>
        <BaseBox className={classes.content} pt="2xs" pb="xs">
          {children}
        </BaseBox>
      </BaseCollapse>
    </BaseBox>
  );
}
