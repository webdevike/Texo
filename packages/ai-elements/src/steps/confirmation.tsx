// Adapted from shadcn/ui AI Elements Confirmation (https://ui.shadcn.com/docs/ai-elements/base/confirmation), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconCheck, IconShieldQuestion, IconX } from '@tabler/icons-react';
import {
  BaseBadge,
  BaseButton,
  BaseGroup,
  BaseStack,
  BaseText,
  BaseThemeIcon,
  useBaseUncontrolled,
} from '@texo/ui';
import type { ReactNode } from 'react';

import { getTexoToolName, type TexoToolPart } from '../ui-message';
import classes from './steps.module.css';

/** Where an approval stands: waiting for an answer, approved or denied. */
export type TexoConfirmationState = 'requested' | 'approved' | 'denied';

/** The answer to pass to the AI SDK's `addToolApprovalResponse`. */
export interface TexoApprovalResponse {
  /** The approval id (`part.approval.id`). */
  id: string;
  /** Whether the person approved the call. */
  approved: boolean;
}

export interface TexoConfirmationProps {
  /** The question, naming exactly what will run ("Email the overspend report to 3 suppliers?"); with `part`, defaults to "Run <tool>?". */
  title?: ReactNode;
  /** Details under the question: what the call will touch, or why the agent wants to run it. */
  description?: ReactNode;
  /** A Tabler icon at size 18 for the kind of action (`IconMail`, `IconTerminal`). */
  icon?: ReactNode;
  /** An AI SDK tool part: `approval-requested` asks, and a responded, denied or finished part shows the answer. */
  part?: TexoToolPart;
  /** The answer when there is no `part` (controlled); uncontrolled it starts as `requested` and follows the buttons. */
  state?: TexoConfirmationState;
  /** Why the call was denied, shown with the answer; read from `part.approval.reason` when omitted. */
  reason?: ReactNode;
  /** Called when the person approves. */
  onApprove?: () => void;
  /** Called when the person denies. */
  onDeny?: () => void;
  /** Called with `{ id, approved }` for a `part`; pass the AI SDK's `addToolApprovalResponse` straight in. */
  onRespond?: (response: TexoApprovalResponse) => void;
  /** Label of the approve button; default "Approve". */
  approveLabel?: string;
  /** Label of the deny button; default "Deny". */
  denyLabel?: string;
}

function partState(part: TexoToolPart): TexoConfirmationState {
  if (part.state === 'approval-requested') return 'requested';
  if (part.state === 'output-denied' || part.approval?.approved === false)
    return 'denied';
  return 'approved';
}

/** Asks the person to approve or deny a tool call before it runs, then shows the answer. */
export function TexoConfirmation({
  title,
  description,
  icon,
  part,
  state,
  reason,
  onApprove,
  onDeny,
  onRespond,
  approveLabel = 'Approve',
  denyLabel = 'Deny',
}: TexoConfirmationProps) {
  const [answer, setAnswer] = useBaseUncontrolled<TexoConfirmationState>({
    value: state ?? (part ? partState(part) : undefined),
    defaultValue: 'requested',
    finalValue: 'requested',
  });
  const respond = (approved: boolean) => {
    setAnswer(approved ? 'approved' : 'denied');
    if (approved) onApprove?.();
    else onDeny?.();
    if (part?.approval) onRespond?.({ id: part.approval.id, approved });
  };
  const question =
    title ?? (part ? `Run ${getTexoToolName(part)}?` : 'Run this tool?');
  const why = reason ?? part?.approval?.reason;

  return (
    <BaseGroup
      className={classes.confirmation}
      gap="sm"
      wrap="nowrap"
      align="flex-start"
      role="group"
      aria-label={typeof question === 'string' ? question : 'Approval'}
    >
      <BaseThemeIcon
        variant="light"
        color="gray"
        size="md"
        radius="md"
        aria-hidden
      >
        {icon ?? <IconShieldQuestion size={18} />}
      </BaseThemeIcon>
      <BaseGroup
        gap="sm"
        className={classes.confirmationBody}
        justify="space-between"
        align="center"
      >
        <BaseStack gap="2xs" className={classes.confirmationText}>
          <BaseText size="sm" fw={500}>
            {question}
          </BaseText>
          {description !== undefined && (
            <BaseText size="sm" c="dimmed">
              {description}
            </BaseText>
          )}
          {answer === 'denied' && why !== undefined && (
            <BaseText size="sm" c="dimmed">
              Reason: {why}
            </BaseText>
          )}
        </BaseStack>
        {answer === 'requested' ? (
          <BaseGroup gap="xs" wrap="nowrap">
            <BaseButton
              size="xs"
              variant="default"
              onClick={() => respond(false)}
            >
              {denyLabel}
            </BaseButton>
            <BaseButton size="xs" onClick={() => respond(true)}>
              {approveLabel}
            </BaseButton>
          </BaseGroup>
        ) : answer === 'approved' ? (
          <BaseBadge
            variant="light"
            color="teal"
            leftSection={<IconCheck size={14} />}
            role="status"
          >
            Approved
          </BaseBadge>
        ) : (
          <BaseBadge
            variant="light"
            color="red"
            leftSection={<IconX size={14} />}
            role="status"
          >
            Denied
          </BaseBadge>
        )}
      </BaseGroup>
    </BaseGroup>
  );
}
