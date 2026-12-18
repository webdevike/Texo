// Adapted from shadcn/ui AI Elements Plan (https://ui.shadcn.com/docs/ai-elements/base/plan), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconRoute } from '@tabler/icons-react';
import { BaseStack, BaseText } from '@texo/ui';
import type { ReactNode } from 'react';

import { TexoTrace, TexoTraceStep, type TexoTraceStatus } from '../trace';
import { rollupStatus, statusIcon } from './shared';

/** One step of a plan. */
export interface TexoPlanStep {
  /** Stable key. */
  id: string;
  /** What the step does ("Pull orders for Dec 8 to Dec 14"). */
  title: ReactNode;
  /** `done`, `running` (the step in progress), `pending` (not started) or `error`. */
  status: TexoTraceStatus;
  /** Detail shown when the step expands: why it is needed, what it found. */
  description?: ReactNode;
}

export interface TexoPlanProps {
  /** What the plan is for ("Audit December invoices"). */
  title: ReactNode;
  /** Context shown above the steps when the plan is open. */
  description?: ReactNode;
  /** The steps in order, each with its status. */
  steps: TexoPlanStep[];
  /** The agent is still writing or working the plan: the header spins even between steps. */
  streaming?: boolean;
  /** A Tabler icon at size 16 for the header. */
  icon?: ReactNode;
  /** Start with the steps showing; default `true`. */
  defaultOpen?: boolean;
  /** Controlled expanded state, with `onOpenChange`. */
  open?: boolean;
  /** Called when the reader opens or closes the plan. */
  onOpenChange?: (open: boolean) => void;
}

/** The steps the agent plans to take and how far it got: a header with "3 of 5 done" over a checklist. */
export function TexoPlan({
  title,
  description,
  steps,
  streaming = false,
  icon,
  defaultOpen = true,
  open,
  onOpenChange,
}: TexoPlanProps) {
  const done = steps.filter((s) => s.status === 'done').length;
  const failed = steps.filter((s) => s.status === 'error').length;
  const status = streaming
    ? 'running'
    : rollupStatus(steps.map((s) => s.status));
  return (
    <TexoTraceStep
      title={title}
      icon={icon ?? <IconRoute size={16} />}
      description={`${done} of ${steps.length} done${failed ? `, ${failed} failed` : ''}`}
      status={status === 'pending' ? 'done' : status}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
    >
      <BaseStack gap="xs">
        {description !== undefined && (
          <BaseText size="sm" c="dimmed">
            {description}
          </BaseText>
        )}
        <TexoTrace>
          {steps.map((step) => (
            <TexoTraceStep
              key={step.id}
              title={step.title}
              icon={statusIcon(step.status)}
              status={step.status}
            >
              {step.description !== undefined && (
                <BaseText component="div" size="sm" c="dimmed">
                  {step.description}
                </BaseText>
              )}
            </TexoTraceStep>
          ))}
        </TexoTrace>
      </BaseStack>
    </TexoTraceStep>
  );
}
