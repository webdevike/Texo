// Adapted from shadcn/ui AI Elements Message Scroller (https://ui.shadcn.com/docs/ai-elements/base/message-scroller), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconArrowDown } from '@tabler/icons-react';
import {
  BaseActionIcon,
  BaseBox,
  BaseTransition,
  type BaseBoxProps,
  useBaseReducedMotion,
} from '@texo/ui';
import {
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

import classes from './message-scroller.module.css';
import {
  distanceFromEnd,
  followAfterScroll,
  scrollTargetAfterChange,
} from './scroll-follow';

/** Commands for a `TexoMessageScroller`, through its `ref`. */
export interface TexoMessageScrollerHandle {
  /** Scrolls to the latest message and follows the reply again. */
  scrollToEnd: () => void;
  /** Scrolls to the first message. */
  scrollToStart: () => void;
}

export interface TexoMessageScrollerProps {
  /** The turns: `TexoMessage`s, checkpoints, steps, in order. */
  children: ReactNode;
  /** Fixed height of the scroller (a number in px or a CSS size such as `100%`). */
  h?: BaseBoxProps['h'];
  /** Maximum height: the scroller grows with its content up to it, then scrolls. */
  mah?: BaseBoxProps['mah'];
  /** Accessible name of the transcript, read by screen readers. Default `Messages`. */
  label?: string;
  /** Receives `scrollToEnd` and `scrollToStart`. */
  ref?: Ref<TexoMessageScrollerHandle>;
}

/** Turns a `TexoMessage` marks as the person's, so a new one scrolls the thread to the end. */
const USER_TURN = '[data-texo-turn="user"]';
/** Fallback for "about a line" when the viewport's line height is `normal`. */
const LINE = 24;

/**
 * A chat transcript viewport: follows a streaming reply while the reader is at the end, keeps
 * their place once they scroll up, offers a Scroll to end button and scrolls to the end when the
 * person sends a new message.
 */
export function TexoMessageScroller({
  children,
  h,
  mah,
  label = 'Messages',
  ref,
}: TexoMessageScrollerProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const lastTop = useRef(0);
  const threshold = useRef(LINE);
  const reduceMotion = useBaseReducedMotion();
  const smooth = useRef(!reduceMotion);
  smooth.current = !reduceMotion;
  const [atEnd, setAtEnd] = useState(true);

  const scrollToEnd = useCallback(() => {
    const el = viewport.current;
    if (!el) return;
    following.current = true;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth.current ? 'smooth' : 'auto',
    });
  }, []);
  const scrollToStart = useCallback(() => {
    following.current = false;
    viewport.current?.scrollTo({
      top: 0,
      behavior: smooth.current ? 'smooth' : 'auto',
    });
  }, []);
  useImperativeHandle(ref, () => ({ scrollToEnd, scrollToStart }), [
    scrollToEnd,
    scrollToStart,
  ]);

  useEffect(() => {
    const el = viewport.current!;
    const inner = content.current!;
    threshold.current =
      Number.parseFloat(getComputedStyle(el).lineHeight) || LINE;
    let userTurns = -1;
    const sync = () => {
      const turns = inner.querySelectorAll(USER_TURN).length;
      const newTurn = userTurns >= 0 && turns > userTurns;
      userTurns = turns;
      if (newTurn) following.current = true;
      const metrics = metricsOf(el);
      const target = scrollTargetAfterChange(
        following.current,
        newTurn,
        metrics,
      );
      // A new turn glides into place; a streaming reply is followed without easing so it never lags.
      if (target !== null)
        el.scrollTo({
          top: target,
          behavior: newTurn && smooth.current ? 'smooth' : 'auto',
        });
      setAtEnd(
        distanceFromEnd(
          target === null ? metrics : { ...metrics, scrollTop: target },
        ) <= threshold.current,
      );
    };
    const observer = new ResizeObserver(sync);
    observer.observe(inner);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onScroll = () => {
    const el = viewport.current!;
    const metrics = metricsOf(el);
    following.current = followAfterScroll(
      following.current,
      lastTop.current,
      metrics,
      threshold.current,
    );
    lastTop.current = metrics.scrollTop;
    setAtEnd(distanceFromEnd(metrics) <= threshold.current);
  };

  return (
    <BaseBox className={classes.root} h={h} mah={mah}>
      <BaseBox
        ref={viewport}
        className={classes.viewport}
        onScroll={onScroll}
        role="log"
        aria-label={label}
        aria-relevant="additions"
        tabIndex={0}
      >
        <BaseBox ref={content} className={classes.content}>
          {children}
        </BaseBox>
      </BaseBox>
      <BaseTransition mounted={!atEnd} transition="pop" duration={150}>
        {(styles) => (
          <BaseActionIcon
            className={classes.toEnd}
            style={styles}
            variant="default"
            radius="xl"
            size="lg"
            aria-label="Scroll to end"
            onClick={scrollToEnd}
          >
            <IconArrowDown size={16} />
          </BaseActionIcon>
        )}
      </BaseTransition>
    </BaseBox>
  );
}

function metricsOf(el: HTMLElement) {
  return {
    scrollTop: el.scrollTop,
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
  };
}
