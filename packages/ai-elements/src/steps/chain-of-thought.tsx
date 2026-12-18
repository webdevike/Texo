// Adapted from shadcn/ui AI Elements Chain of Thought (https://ui.shadcn.com/docs/ai-elements/base/chain-of-thought), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconBulb } from '@tabler/icons-react';
import { BaseBadge, BaseGroup, BaseImage, BaseStack, BaseText } from '@texo/ui';
import { Children, type ReactNode } from 'react';

import { TexoTrace, TexoTraceStep, type TexoTraceStatus } from '../trace';
import { rollupStatus, statusIcon, useAutoOpen } from './shared';
import classes from './steps.module.css';

/** A search result a step found, shown as a badge with its hostname. */
export interface TexoChainOfThoughtResult {
  /** The result's address; the badge shows its hostname. */
  url: string;
  /** The page title, shown on hover. */
  title?: string;
}

/** One step in a chain of thought. */
export interface TexoChainOfThoughtStep {
  /** Stable key. */
  id: string;
  /** What the step did, in the tense of its status ("Searched supplier price notices"). */
  title: ReactNode;
  /** Default `done`. */
  status?: TexoTraceStatus;
  /** A Tabler icon at size 16; defaults to a status circle. */
  icon?: ReactNode;
  /** Secondary text after the title: a count or a duration. */
  description?: ReactNode;
  /** Search results, shown as hostname badges when the step expands. */
  results?: TexoChainOfThoughtResult[];
  /** An image the step looked at or made, shown when the step expands. */
  image?: { src: string; alt: string; caption?: ReactNode };
  /** Opens the source in a new tab. */
  href?: string;
  /** Free detail shown when the step expands, after results and image. */
  detail?: ReactNode;
  /** Start with the detail showing. */
  defaultOpen?: boolean;
}

export interface TexoChainOfThoughtProps {
  /** The steps the agent took, in order. */
  steps?: TexoChainOfThoughtStep[];
  /** Extra steps after `steps` (`TexoTraceStep`, `TexoTool`, `TexoReasoning`). */
  children?: ReactNode;
  /** The summary line; defaults to "Researching" while it runs and "Researched in N steps" after. */
  title?: ReactNode;
  /** The agent is still working (steps stream and the reply has not started); defaults to any step running. */
  streaming?: boolean;
  /** A Tabler icon at size 16 for the summary once it is done. */
  icon?: ReactNode;
  /** Controlled expanded state; when omitted the summary opens while it runs and closes after, unless the reader toggled it. */
  open?: boolean;
  /** Start expanded or collapsed regardless of streaming. */
  defaultOpen?: boolean;
  /** Called when the reader opens or closes the summary. */
  onOpenChange?: (open: boolean) => void;
}

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** A summary line ("Researched in 3 steps") that expands into the steps the agent took to answer. */
export function TexoChainOfThought({
  steps = [],
  children,
  title,
  streaming,
  icon,
  open,
  defaultOpen,
  onOpenChange,
}: TexoChainOfThoughtProps) {
  const statuses = steps.map((s) => s.status ?? 'done');
  const running = streaming ?? statuses.includes('running');
  const failed = statuses.filter((s) => s === 'error').length;
  const status = running
    ? 'running'
    : failed > 0
      ? 'error'
      : rollupStatus(statuses) === 'pending'
        ? 'pending'
        : 'done';
  const [opened, setOpened] = useAutoOpen(
    running,
    open,
    defaultOpen,
    onOpenChange,
  );
  const count = steps.length + Children.toArray(children).length;
  const summary =
    title ??
    (running
      ? 'Researching'
      : `Researched in ${count} ${count === 1 ? 'step' : 'steps'}${failed ? `, ${failed} failed` : ''}`);

  return (
    <TexoTraceStep
      title={summary}
      icon={icon ?? <IconBulb size={16} />}
      status={status}
      open={opened}
      onOpenChange={setOpened}
    >
      <TexoTrace>
        {steps.map((step) => {
          const hasDetail =
            (step.results?.length ?? 0) > 0 ||
            step.image !== undefined ||
            step.detail !== undefined;
          return (
            <TexoTraceStep
              key={step.id}
              title={step.title}
              icon={step.icon ?? statusIcon(step.status ?? 'done')}
              status={step.status}
              description={step.description}
              href={step.href}
              defaultOpen={step.defaultOpen}
            >
              {hasDetail && (
                <BaseStack gap="xs">
                  {step.results && step.results.length > 0 && (
                    <BaseGroup gap="2xs">
                      {step.results.map((result) => (
                        <BaseBadge
                          key={result.url}
                          variant="default"
                          size="sm"
                          radius="sm"
                          title={result.title}
                        >
                          {hostname(result.url)}
                        </BaseBadge>
                      ))}
                    </BaseGroup>
                  )}
                  {step.image && (
                    <BaseStack gap="2xs">
                      <BaseImage
                        src={step.image.src}
                        alt={step.image.alt}
                        className={classes.image}
                      />
                      {step.image.caption !== undefined && (
                        <BaseText size="xs" c="dimmed">
                          {step.image.caption}
                        </BaseText>
                      )}
                    </BaseStack>
                  )}
                  {step.detail !== undefined && (
                    <BaseText component="div" size="sm" c="dimmed">
                      {step.detail}
                    </BaseText>
                  )}
                </BaseStack>
              )}
            </TexoTraceStep>
          );
        })}
        {children}
      </TexoTrace>
    </TexoTraceStep>
  );
}
