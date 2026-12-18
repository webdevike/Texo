// A personal assistant's chat, texting style: short bubbles, a typing indicator, tappable next steps, and an entrance
// for messages that arrive while the chat is open (not for history). Interaction patterns follow Relay's chat.
import { BaseBox, BaseButton, BaseGroup, BaseText } from '@texo/ui';
import { TexoStreamingMarkdown } from '@texo/markdown';
import { useEffect, useRef, type ReactNode } from 'react';

import classes from './assistant.module.css';

export interface TexoBubblesProps {
  /** `user` bubbles sit on the right in the primary color; `assistant` bubbles on the left, as markdown. */
  from: 'user' | 'assistant';
  /** One string per bubble, in order. */
  bubbles: string[];
  /** Cards that go with the message, under its bubbles: a data view, a question, a proposed change, a work card. */
  children?: ReactNode;
  /** A quiet line under the message ("Seen", a time). */
  footer?: ReactNode;
  /** Plays the entrance (a message that just arrived; see `useTexoEntrances`). */
  entering?: boolean;
  /** The last bubble is still arriving. */
  streaming?: boolean;
}

/** One message as a run of bubbles from one sender, set close together (`TexoThread` spaces senders apart). */
export function TexoBubbles({
  from,
  bubbles,
  children,
  footer,
  entering = false,
  streaming = false,
}: TexoBubblesProps) {
  return (
    <BaseBox
      className={classes.message}
      data-from={from}
      data-texo-turn={from}
      data-entering={entering || undefined}
    >
      {bubbles.map((text, i) => (
        <BaseBox key={i} className={classes.bubble} data-from={from}>
          {from === 'user' ? (
            <BaseText size="sm" className={classes.userText}>
              {text}
            </BaseText>
          ) : (
            <TexoStreamingMarkdown
              streaming={streaming && i === bubbles.length - 1}
            >
              {text}
            </TexoStreamingMarkdown>
          )}
        </BaseBox>
      ))}
      {children}
      {footer && (
        <BaseText
          component="div"
          size="xs"
          c="dimmed"
          className={classes.footer}
        >
          {footer}
        </BaseText>
      )}
    </BaseBox>
  );
}

export interface TexoTypingProps {
  /** Who is typing, read by screen readers ("Assistant is typing"). */
  label?: string;
}

/** Three dots in a bubble while the assistant works on a reply. */
export function TexoTyping({ label = 'Assistant is typing' }: TexoTypingProps) {
  return (
    <BaseBox
      className={classes.message}
      data-from="assistant"
      data-entering
      role="status"
      aria-label={label}
    >
      <BaseBox className={classes.typing}>
        <span />
        <span />
        <span />
      </BaseBox>
    </BaseBox>
  );
}

export interface TexoThreadProps {
  /** `TexoBubbles` and `TexoTyping`, oldest first. */
  children: ReactNode;
}

/** The messages of a chat: close together within one sender's run, further apart when the sender changes. */
export function TexoThread({ children }: TexoThreadProps) {
  return <BaseBox className={classes.thread}>{children}</BaseBox>;
}

/** A next step under the newest reply: a label, sent as written unless the page handles it. */
export interface TexoReplyChip {
  label: string;
}

export interface TexoReplyChipsProps<T extends TexoReplyChip> {
  /** Two to four short answers (at most 24 characters each read best). */
  replies: T[];
  /** Called with the tapped reply. */
  onSelect: (reply: T) => void;
  /** Off while the assistant is answering. */
  disabled?: boolean;
}

/** Tappable answers under the newest reply; a tap sends it like a typed message. Show them only on the last reply. */
export function TexoReplyChips<T extends TexoReplyChip>({
  replies,
  onSelect,
  disabled = false,
}: TexoReplyChipsProps<T>) {
  if (!replies.length) return null;
  return (
    <BaseGroup
      gap="xs"
      className={classes.chips}
      role="group"
      aria-label="Suggested replies"
    >
      {replies.map((reply) => (
        <BaseButton
          key={reply.label}
          variant="default"
          radius="xl"
          size="compact-sm"
          fw={500}
          className={classes.chip}
          disabled={disabled}
          onClick={() => onSelect(reply)}
        >
          {reply.label}
        </BaseButton>
      ))}
    </BaseGroup>
  );
}

/**
 * Which of `ids` arrived after the chat first showed messages: those get an entrance; the history that loads first
 * does not. Pass every message id, in order.
 */
export function useTexoEntrances(ids: string[]): Set<string> {
  const known = useRef<Set<string> | null>(null);
  const seen = known.current;
  const entering = new Set(seen ? ids.filter((id) => !seen.has(id)) : []);
  useEffect(() => {
    if (ids.length) known.current = new Set([...(known.current ?? []), ...ids]);
  });
  return entering;
}
