import type { ReactNode } from 'react';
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
export declare function TexoMessage({ from, text, streaming, children, avatar, header, footer, actions, copy, }: TexoMessageProps): import("react").JSX.Element;
export interface TexoMessageGroupProps {
    /** Consecutive `TexoMessage`s from one sender. */
    children: ReactNode;
}
/** Consecutive turns from one sender, set closer together than separate turns. */
export declare function TexoMessageGroup({ children }: TexoMessageGroupProps): import("react").JSX.Element;
//# sourceMappingURL=message.d.ts.map