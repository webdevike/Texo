import { type BaseBoxProps } from '../../index.js';
import { type ReactNode, type Ref } from 'react';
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
/**
 * A chat transcript viewport: follows a streaming reply while the reader is at the end, keeps
 * their place once they scroll up, offers a Scroll to end button and scrolls to the end when the
 * person sends a new message.
 */
export declare function TexoMessageScroller({ children, h, mah, label, ref, }: TexoMessageScrollerProps): import("react").JSX.Element;
//# sourceMappingURL=message-scroller.d.ts.map