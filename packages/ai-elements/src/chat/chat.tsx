// Adapted from shadcn/ui AI Elements Chat (https://ui.shadcn.com/docs/ai-elements/base/chat), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { BaseBox, type BaseBoxProps } from '@texo/ui';
import { Children, type ReactNode, type Ref } from 'react';

import classes from './chat.module.css';
import {
  TexoMessageScroller,
  type TexoMessageScrollerHandle,
} from './message-scroller';

export interface TexoChatProps {
  /** The turns: `TexoMessage`s and checkpoints, in order. */
  children?: ReactNode;
  /** The field docked under the thread, usually a `TexoPromptInput` (with `TexoSuggestion` above it). */
  input: ReactNode;
  /** Shown in place of the thread while it has no turns: a greeting, suggestions. */
  empty?: ReactNode;
  /** Height of the whole chat; the thread scrolls inside it. Default `100%` of its parent. */
  h?: BaseBoxProps['h'];
  /** Receives the thread's `scrollToEnd` and `scrollToStart`. */
  scrollerRef?: Ref<TexoMessageScrollerHandle>;
}

/** A conversation with the agent: the thread in a message scroller and the prompt input docked under it. */
export function TexoChat({
  children,
  input,
  empty,
  h = '100%',
  scrollerRef,
}: TexoChatProps) {
  const isEmpty = Children.toArray(children).length === 0;
  return (
    <BaseBox className={classes.root} h={h}>
      {isEmpty && empty ? (
        <BaseBox className={classes.empty}>{empty}</BaseBox>
      ) : (
        <BaseBox className={classes.thread}>
          <TexoMessageScroller ref={scrollerRef}>
            {children}
          </TexoMessageScroller>
        </BaseBox>
      )}
      {input}
    </BaseBox>
  );
}
