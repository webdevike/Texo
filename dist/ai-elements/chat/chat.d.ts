import { type BaseBoxProps } from '../../index.js';
import { type ReactNode, type Ref } from 'react';
import { type TexoMessageScrollerHandle } from './message-scroller';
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
export declare function TexoChat({ children, input, empty, h, scrollerRef, }: TexoChatProps): import("react").JSX.Element;
//# sourceMappingURL=chat.d.ts.map