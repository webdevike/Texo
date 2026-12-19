// The cards a personal assistant puts in its chat: a clarifying question (pinned above the input until answered), a
// compact live card for work it started, and a proposed record change the person confirms.
import {
  IconAlertTriangle,
  IconArrowBackUp,
  IconArrowRight,
  IconCheck,
  IconChevronDown,
  IconHandStop,
  IconX,
} from '@tabler/icons-react';
import {
  BaseBadge,
  BaseBox,
  BaseButton,
  BaseCode,
  BaseCollapse,
  BaseGroup,
  BaseKbd,
  BaseLoader,
  BaseStack,
  BaseText,
  BaseUnstyledButton,
  formatTexoValue,
} from '@texo/ui';
import { useState, type KeyboardEvent, type ReactNode } from 'react';

import classes from './assistant.module.css';

export interface TexoQuestionOption {
  label: string;
  /** One quiet line under the label. */
  description?: string;
}

export interface TexoQuestionProps {
  /** The question, one short sentence. */
  question: string;
  /** Two to four answers; keys 1 to 4 pick them. */
  options: TexoQuestionOption[];
  /** Called with the picked option's label. */
  onAnswer: (answer: string) => void;
  /** Off while an answer is on its way. */
  disabled?: boolean;
  /** The quiet line above the question. Default "Quick question". */
  header?: ReactNode;
  /** The quiet line under the options. Default "Or type your own answer below". */
  footer?: ReactNode;
}

/**
 * A clarifying question: tap an option (or press its number). Put it above the prompt input while it is open, so it
 * stays in view until answered; another answer is typed in that input (one text field, not two).
 */
export function TexoQuestion({
  question,
  options,
  onAnswer,
  disabled = false,
  header = 'Quick question',
  footer = 'Or type your own answer below',
}: TexoQuestionProps) {
  const send = (answer: string) => {
    if (!disabled) onAnswer(answer);
  };
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest('input, textarea')) return;
    const pick = options[Number(event.key) - 1];
    if (pick && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      send(pick.label);
    }
  }
  return (
    <BaseBox
      className={classes.question}
      role="group"
      aria-label={question}
      onKeyDown={keys}
    >
      <BaseStack gap="sm">
        <BaseStack gap="2xs">
          <BaseText size="xs" fw={600} c="dimmed" tt="uppercase">
            {header}
          </BaseText>
          <BaseText size="sm" fw={500}>
            {question}
          </BaseText>
        </BaseStack>
        <BaseStack gap="xs" role="radiogroup" aria-label={question}>
          {options.slice(0, 4).map((option, i) => (
            <BaseUnstyledButton
              key={option.label}
              role="radio"
              aria-checked={false}
              className={classes.option}
              disabled={disabled}
              onClick={() => send(option.label)}
            >
              <BaseGroup gap="sm" wrap="nowrap">
                <BaseKbd size="xs">{i + 1}</BaseKbd>
                <BaseStack gap={0} className={classes.grow}>
                  <BaseText size="sm">{option.label}</BaseText>
                  {option.description && (
                    <BaseText size="xs" c="dimmed">
                      {option.description}
                    </BaseText>
                  )}
                </BaseStack>
              </BaseGroup>
            </BaseUnstyledButton>
          ))}
        </BaseStack>
        {footer && (
          <BaseText size="xs" c="dimmed">
            {footer}
          </BaseText>
        )}
      </BaseStack>
    </BaseBox>
  );
}

/** Where a piece of work stands: running, waiting on the person, finished, or failed. */
export type TexoWorkState = 'working' | 'waiting' | 'done' | 'failed';

export interface TexoWorkStep {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'done' | 'error';
  detail?: string;
}

export interface TexoWorkRound {
  n: number;
  prompt: string;
  summary: string;
}

export interface TexoWorkCardProps {
  /** What the work is ("Add a savings chart to Overview"). */
  title: string;
  /** Where it is now, in one line ("Building it", "Ready to compare"). */
  status: string;
  state: TexoWorkState;
  /** The steps, shown when the card opens. */
  steps?: TexoWorkStep[];
  /** A draft's rounds, newest last; each earlier one can be made the draft again with `onBack`. */
  rounds?: TexoWorkRound[];
  /** Makes round `n` the draft again. Shown only while `state` is `waiting`. */
  onBack?: (n: number) => void;
  /**
   * The technical error behind a failure, under a closed "Details" disclosure. `status` says what went wrong in plain
   * words; this is for whoever wants the exact message.
   */
  details?: string;
  /** What the work looks like so far, under the status line while it runs (a page spec drawing as it is written). */
  preview?: ReactNode;
}

const stateIcon: Record<TexoWorkState, ReactNode> = {
  working: <BaseLoader size={14} />,
  waiting: <IconHandStop size={14} />,
  done: <IconCheck size={14} />,
  failed: <IconAlertTriangle size={14} />,
};

/** A compact live card for work the assistant started: one line with its state, its steps and rounds on demand. */
export function TexoWorkCard({
  title,
  status,
  state,
  steps = [],
  rounds = [],
  onBack,
  details,
  preview,
}: TexoWorkCardProps) {
  const [open, setOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const hasMore = steps.length > 0 || rounds.length > 1;
  return (
    <BaseBox className={classes.work} data-state={state}>
      <BaseUnstyledButton
        className={classes.workHead}
        aria-expanded={hasMore ? open : undefined}
        onClick={() => hasMore && setOpen((o) => !o)}
      >
        <BaseGroup gap="sm" wrap="nowrap">
          <BaseBox className={classes.workIcon} data-state={state}>
            {stateIcon[state]}
          </BaseBox>
          <BaseStack gap={0} className={classes.grow}>
            <BaseText size="sm" fw={500} truncate="end" title={title}>
              {title}
            </BaseText>
            <BaseText
              size="xs"
              c={state === 'failed' ? 'red' : 'dimmed'}
              aria-live="polite"
            >
              {status}
              {rounds.length > 1 ? ` · round ${rounds.length}` : ''}
            </BaseText>
          </BaseStack>
          {hasMore && (
            <IconChevronDown
              size={16}
              className={classes.chevron}
              data-open={open || undefined}
            />
          )}
        </BaseGroup>
      </BaseUnstyledButton>
      {preview && <BaseBox className={classes.workDetail}>{preview}</BaseBox>}
      {details && (
        <BaseStack gap="2xs" className={classes.workDetail}>
          <BaseUnstyledButton
            className={classes.detailsToggle}
            aria-expanded={showDetails}
            onClick={() => setShowDetails((o) => !o)}
          >
            <BaseGroup gap="2xs" wrap="nowrap">
              <BaseText size="xs" c="dimmed">
                Details
              </BaseText>
              <IconChevronDown
                size={12}
                className={classes.chevron}
                data-open={showDetails || undefined}
              />
            </BaseGroup>
          </BaseUnstyledButton>
          <BaseCollapse expanded={showDetails}>
            <BaseCode block className={classes.details}>
              {details}
            </BaseCode>
          </BaseCollapse>
        </BaseStack>
      )}
      <BaseCollapse expanded={open}>
        <BaseStack gap="xs" className={classes.workBody}>
          {steps.map((step) => (
            <BaseGroup key={step.id} gap="xs" wrap="nowrap">
              <BaseBox className={classes.stepDot} data-status={step.status} />
              <BaseText
                size="xs"
                c={step.status === 'pending' ? 'dimmed' : undefined}
              >
                {step.title}
              </BaseText>
            </BaseGroup>
          ))}
          {rounds.length > 1 && (
            <BaseStack gap="2xs" className={classes.rounds}>
              <BaseText size="xs" fw={600} c="dimmed">
                Rounds
              </BaseText>
              {rounds.map((round) => {
                const current = round.n === rounds.length;
                return (
                  <BaseGroup key={round.n} gap="xs" wrap="nowrap">
                    <BaseText size="xs" c="dimmed" className={classes.roundN}>
                      {round.n}
                    </BaseText>
                    <BaseText
                      size="xs"
                      className={classes.grow}
                      truncate="end"
                      title={round.summary || round.prompt}
                    >
                      {round.summary || round.prompt}
                    </BaseText>
                    {current ? (
                      <BaseBadge size="xs" variant="light">
                        Draft
                      </BaseBadge>
                    ) : (
                      onBack &&
                      state === 'waiting' && (
                        <BaseButton
                          size="compact-xs"
                          variant="subtle"
                          leftSection={<IconArrowBackUp size={12} />}
                          onClick={() => onBack(round.n)}
                        >
                          Back to this
                        </BaseButton>
                      )
                    )}
                  </BaseGroup>
                );
              })}
            </BaseStack>
          )}
        </BaseStack>
      </BaseCollapse>
    </BaseBox>
  );
}

/** One field a proposed change writes: its value now and after. */
export interface TexoActionChange {
  field: string;
  /** A label for the field; default the field name, readable. */
  label?: string;
  from: string | number | null;
  to: string | number | null;
}

export interface TexoActionCardProps {
  /** What will happen, in a few words ("Set truck T-12's dispatcher to Lee"). */
  title: string;
  /** The record it changes ("Truck 12"); a new record shows "New record". */
  record?: ReactNode;
  /** Exactly what will be written. */
  changes: TexoActionChange[];
  state: 'proposed' | 'done' | 'cancelled' | 'failed';
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
  /** Off while the answer is on its way. */
  disabled?: boolean;
}

const readable = (field: string) =>
  field.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const shown = (value: string | number | null) =>
  typeof value === 'number'
    ? formatTexoValue(value, 'number')
    : formatTexoValue(value);

/** A record change the assistant proposes: what will change, field by field, with Confirm and Cancel. */
export function TexoActionCard({
  title,
  record,
  changes,
  state,
  error,
  onConfirm,
  onCancel,
  disabled = false,
}: TexoActionCardProps) {
  const answer = {
    done: { color: 'green', label: 'Done', icon: <IconCheck size={12} /> },
    cancelled: { color: 'gray', label: 'Cancelled', icon: <IconX size={12} /> },
    failed: {
      color: 'red',
      label: 'Not changed',
      icon: <IconAlertTriangle size={12} />,
    },
  } as const;
  return (
    <BaseBox className={classes.action} data-state={state}>
      <BaseStack gap="sm">
        <BaseGroup justify="space-between" wrap="nowrap" align="flex-start">
          <BaseStack gap={0} className={classes.grow}>
            <BaseText size="sm" fw={600}>
              {title}
            </BaseText>
            {record && (
              <BaseText size="xs" c="dimmed">
                {record}
              </BaseText>
            )}
          </BaseStack>
          {state !== 'proposed' && (
            <BaseBadge
              variant="light"
              color={answer[state].color}
              leftSection={answer[state].icon}
            >
              {answer[state].label}
            </BaseBadge>
          )}
        </BaseGroup>
        <BaseStack gap="xs" role="list" aria-label="What will change">
          {changes.map((c) => (
            <BaseGroup
              key={c.field}
              gap="xs"
              wrap="nowrap"
              role="listitem"
              className={classes.diff}
            >
              <BaseText size="xs" c="dimmed" className={classes.diffField}>
                {c.label ?? readable(c.field)}
              </BaseText>
              <BaseText
                size="sm"
                td={
                  state === 'proposed' || state === 'done'
                    ? 'line-through'
                    : undefined
                }
                c="dimmed"
              >
                {shown(c.from)}
              </BaseText>
              <IconArrowRight size={14} className={classes.diffArrow} />
              <BaseText size="sm" fw={600}>
                {shown(c.to)}
              </BaseText>
            </BaseGroup>
          ))}
        </BaseStack>
        {error && (
          <BaseText size="xs" c="red">
            {error}
          </BaseText>
        )}
        {state === 'proposed' && (
          <BaseGroup gap="xs">
            <BaseButton
              size="xs"
              radius="xl"
              onClick={onConfirm}
              disabled={disabled}
              leftSection={<IconCheck size={14} />}
            >
              Confirm
            </BaseButton>
            <BaseButton
              size="xs"
              radius="xl"
              variant="default"
              onClick={onCancel}
              disabled={disabled}
            >
              Cancel
            </BaseButton>
          </BaseGroup>
        )}
      </BaseStack>
    </BaseBox>
  );
}
