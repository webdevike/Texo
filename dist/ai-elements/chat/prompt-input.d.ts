import { type ReactNode } from 'react';
/** Where a chat request stands, as the AI SDK `useChat` status. */
export type TexoChatStatus = 'ready' | 'submitted' | 'streaming' | 'error';
/** What the person sends: the text and the attached files. */
export interface TexoPromptInputMessage {
    text: string;
    files: File[];
}
export interface TexoPromptInputProps {
    /** Called with the text and files when the person sends (Enter or the send button); the field then clears. */
    onSubmit: (message: TexoPromptInputMessage) => void;
    /** Controlled text, with `onChange`; leave both out to let the field keep its own text. */
    value?: string;
    /** Called with the text on every edit. */
    onChange?: (value: string) => void;
    /** The `useChat` status: while `submitted` or `streaming` the send button becomes a stop button. Default `ready`. */
    status?: TexoChatStatus;
    /** Stops the reply in progress (`useChat().stop`). Without it the send button shows a spinner while busy. */
    onStop?: () => void;
    /** Hint shown in the empty field. Default `Send a message`. */
    placeholder?: string;
    /** Adds an attach button and drag and drop for files. */
    allowAttachments?: boolean;
    /** File types the field takes, as the `accept` attribute (`image/*,.pdf,.csv`). */
    accept?: string;
    /** Controlled attached files, with `onAttachmentsChange`. */
    attachments?: File[];
    /** Called with the files whenever one is attached or removed. */
    onAttachmentsChange?: (files: File[]) => void;
    /** Controls on the left of the bottom bar: a `TexoModelSelector`, a `TexoContext`. */
    tools?: ReactNode;
    /** Turns the whole field off. */
    disabled?: boolean;
    /** Accessible name of the text field. Default `Message`. */
    label?: string;
}
/**
 * The field a person types a message to the agent in: text that grows with its content, attached
 * files as removable chips, tool controls and a send button that turns into stop while a reply runs.
 */
export declare function TexoPromptInput({ onSubmit, value, onChange, status, onStop, placeholder, allowAttachments, accept, attachments, onAttachmentsChange, tools, disabled, label, }: TexoPromptInputProps): import("react").JSX.Element;
//# sourceMappingURL=prompt-input.d.ts.map