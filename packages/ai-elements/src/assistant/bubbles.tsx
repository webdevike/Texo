// A personal assistant's chat, texting style: short bubbles, a typing indicator, tappable next steps, and an entrance
// for messages that arrive while the chat is open (not for history). Interaction patterns follow Relay's chat.
import { IconArrowRight } from '@tabler/icons-react';
import { BaseBox, BaseButton, BaseGroup, BaseText } from '@texo/ui';
import { TexoStreamingMarkdown } from '@texo/markdown';
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';

import classes from './assistant.module.css';

export interface TexoBubblesProps {
  /** `user` bubbles sit on the right in the primary color; `assistant` bubbles on the left, as markdown. */
  from: 'user' | 'assistant';
  /** One string per bubble, in order. */
  bubbles: string[];
  /** What the assistant did before it wrote, above the bubbles: a `TexoActivityTree` of its thinking and steps. */
  activity?: ReactNode;
  /** Cards that go with the message, under its bubbles: a data view, a question, a proposed change, a work card. */
  children?: ReactNode;
  /** A quiet line under the message ("Seen", a time). */
  footer?: ReactNode;
  /** Plays the entrance (a message that just arrived; see `useTexoEntrances`). */
  entering?: boolean;
  /**
   * The bubbles are still being written: pass the whole text so far on every update. New words appear one at a time
   * (`useTexoReveal`), so text that arrives in chunks reads word by word.
   */
  streaming?: boolean;
}

/** One message as a run of bubbles from one sender, set close together (`TexoThread` spaces senders apart). */
export function TexoBubbles({
  from,
  bubbles,
  activity,
  children,
  footer,
  entering = false,
  streaming = false,
}: TexoBubblesProps) {
  const shown = useTexoReveal(bubbles, streaming);
  const writing = shown !== bubbles;
  return (
    <BaseBox
      className={classes.message}
      data-from={from}
      data-texo-turn={from}
      data-entering={entering || undefined}
      data-streaming={writing || undefined}
    >
      {activity}
      {shown.map((text, i) => (
        <BaseBox key={i} className={classes.bubble} data-from={from}>
          {from === 'user' ? (
            <BaseText size="sm" className={classes.userText}>
              {text}
            </BaseText>
          ) : (
            <TexoStreamingMarkdown
              streaming={writing && i === shown.length - 1}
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

export interface TexoPageLinkProps {
  /** Where it goes, in the person's words: "Open Top techs". */
  label: string;
  /** The page's URL in the app (`/top-techs`): a real link, so a new tab or a copied link works too. */
  href: string;
  /**
   * Opens the page in place on a plain click (an app that routes on the client); a modified click (new tab, new
   * window) is left to the browser. Without it the link navigates as any link.
   */
  onOpen?: (href: string) => void;
}

/** A link to a page of the app under a message, e.g. the page a change just made: "Open Top techs →". */
export function TexoPageLink({ label, href, onOpen }: TexoPageLinkProps) {
  function click(event: MouseEvent<HTMLAnchorElement>) {
    if (
      !onOpen ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    onOpen(href);
  }
  return (
    <BaseButton
      component="a"
      href={href}
      onClick={click}
      variant="light"
      radius="xl"
      size="compact-sm"
      fw={500}
      rightSection={<IconArrowRight size={14} aria-hidden />}
      className={classes.pageLink}
    >
      {label}
    </BaseButton>
  );
}

/** How fast streamed text is revealed: one word per tick, four while more than `far` characters wait. */
const reveal = { tick: 35, far: 160 };

/** The index just past the next word of `text` after `from` (its trailing space included). */
function nextWord(text: string, from: number) {
  const word = /\S+\s*/y;
  word.lastIndex = Math.min(from, text.length);
  return word.exec(text) ? word.lastIndex : text.length;
}

/**
 * The part of `bubbles` to show while they stream in: a clock adds a word per tick (four when more than `reveal.far`
 * characters wait), so text that arrives in chunks reads word by word, and finishes the rest once `streaming` ends.
 * Messages that mount already written (history) and reduced motion show everything at once. Returns `bubbles` itself
 * once everything shows.
 */
export function useTexoReveal(bubbles: string[], streaming: boolean) {
  const [count, setCount] = useState(() =>
    streaming &&
    !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? 0
      : Infinity,
  );
  const latest = useRef({ bubbles, streaming });
  latest.current = { bubbles, streaming };
  // Mount only: an external clock for a message that started streaming here; it stops once it caught up.
  useEffect(() => {
    if (count === Infinity) return;
    const timer = setInterval(() => {
      const { bubbles, streaming } = latest.current;
      const text = bubbles.join('\n');
      setCount((at) => {
        let next = at;
        for (let n = text.length - at > reveal.far ? 4 : 1; n > 0; n--)
          next = nextWord(text, next);
        if (!streaming && next >= text.length) {
          clearInterval(timer);
          return Infinity;
        }
        return next;
      });
    }, reveal.tick);
    return () => clearInterval(timer);
  }, []);
  if (count === Infinity) return bubbles;
  const shown: string[] = [];
  let left = count;
  for (const bubble of bubbles) {
    if (left <= 0) break;
    shown.push(bubble.slice(0, left));
    left -= bubble.length + 1; // the '\n' between bubbles
  }
  return shown;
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
