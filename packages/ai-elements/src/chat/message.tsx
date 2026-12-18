// Adapted from shadcn/ui AI Elements Message (https://ui.shadcn.com/docs/ai-elements/base/message), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconCheck, IconCopy } from '@tabler/icons-react';
import {
  BaseActionIcon,
  BaseBox,
  BaseGroup,
  BaseStack,
  BaseText,
  BaseTooltip,
  useBaseClipboard,
} from '@texo/ui';
import { TexoStreamingMarkdown } from '@texo/markdown';
import type { ReactNode } from 'react';

import classes from './message.module.css';

/** Who wrote a turn: the person (`user`) or the agent (`assistant`), as AI SDK message roles. */
export type TexoMessageFrom = 'user' | 'assistant';

/** One icon action under a message (retry, good response, edit). */
export interface TexoMessageAction {
  /** What it does, shown as its tooltip and read by screen readers ("Retry"). */
  label: string;
  /** A Tabler icon at size 16. */
  icon: ReactNode;
  /** Runs the action. */
  onClick?: () => void;
  /** Marks a toggle as on (a thumbs up the person gave), announced as pressed. */
  active?: boolean;
}

export interface TexoMessageProps {
  /** Who wrote the turn: `user` turns sit on the right in a quiet bubble, `assistant` turns span the width. */
  from: TexoMessageFrom;
  /** The message text: markdown for the assistant (rendered with `TexoStreamingMarkdown`), plain text for the person. */
  text?: string;
  /** The assistant's text is still arriving, so half-written markdown renders whole. */
  streaming?: boolean;
  /** Free content above the text: agent steps (`TexoTrace`), attachments, a chart. */
  children?: ReactNode;
  /** An avatar (`BaseAvatar` size `sm`) beside the turn. */
  avatar?: ReactNode;
  /** A line above the turn: the sender's name, the time. */
  header?: ReactNode;
  /** A line under the turn: a status ("Delivered", "Failed to send") or other quiet detail. */
  footer?: ReactNode;
  /** Icon actions under the turn, each with a tooltip. */
  actions?: TexoMessageAction[];
  /** Adds a Copy action first that copies `text` to the clipboard. */
  copy?: boolean;
}

/**
 * One turn in a chat: the person's message as a bubble on the right, the agent's reply as
 * markdown across the width, with an optional avatar, header, footer and actions.
 */
export function TexoMessage({
  from,
  text,
  streaming = false,
  children,
  avatar,
  header,
  footer,
  actions,
  copy = false,
}: TexoMessageProps) {
  const clipboard = useBaseClipboard({ timeout: 2000 });
  const user = from === 'user';
  const hasText = text !== undefined && text !== '';
  const showCopy = copy && hasText && !streaming;
  const hasActions = showCopy || (actions?.length ?? 0) > 0;

  return (
    <BaseBox className={classes.root} data-from={from} data-texo-turn={from}>
      {avatar && <BaseBox className={classes.avatar}>{avatar}</BaseBox>}
      <BaseStack className={classes.body} gap="xs">
        {header && (
          <BaseText
            component="div"
            size="xs"
            c="dimmed"
            className={classes.header}
          >
            {header}
          </BaseText>
        )}
        {children}
        {hasText &&
          (user ? (
            <BaseText size="sm" className={classes.bubble}>
              {text}
            </BaseText>
          ) : (
            <TexoStreamingMarkdown streaming={streaming}>
              {text}
            </TexoStreamingMarkdown>
          ))}
        {(footer || hasActions) && (
          <BaseGroup
            className={classes.footer}
            gap="2xs"
            wrap="nowrap"
            data-footer={footer ? true : undefined}
          >
            {footer && (
              <BaseText component="div" size="xs" c="dimmed">
                {footer}
              </BaseText>
            )}
            {showCopy && (
              <MessageAction
                label={clipboard.copied ? 'Copied' : 'Copy'}
                icon={
                  clipboard.copied ? (
                    <IconCheck size={16} />
                  ) : (
                    <IconCopy size={16} />
                  )
                }
                onClick={() => clipboard.copy(text)}
              />
            )}
            {actions?.map((action) => (
              <MessageAction key={action.label} {...action} />
            ))}
          </BaseGroup>
        )}
      </BaseStack>
    </BaseBox>
  );
}

function MessageAction({ label, icon, onClick, active }: TexoMessageAction) {
  return (
    <BaseTooltip label={label}>
      <BaseActionIcon
        variant="subtle"
        color="gray"
        size="md"
        aria-label={label}
        aria-pressed={active}
        onClick={onClick}
        className={classes.action}
      >
        {icon}
      </BaseActionIcon>
    </BaseTooltip>
  );
}

export interface TexoMessageGroupProps {
  /** Consecutive `TexoMessage`s from one sender. */
  children: ReactNode;
}

/** Consecutive turns from one sender, set closer together than separate turns. */
export function TexoMessageGroup({ children }: TexoMessageGroupProps) {
  return (
    <BaseStack gap="xs" className={classes.group}>
      {children}
    </BaseStack>
  );
}
