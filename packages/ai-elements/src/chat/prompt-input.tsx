// Adapted from shadcn/ui AI Elements Prompt Input (https://ui.shadcn.com/docs/ai-elements/base/prompt-input), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import {
  IconArrowUp,
  IconFileSpreadsheet,
  IconFileText,
  IconFileTypePdf,
  IconPaperclip,
  IconPhoto,
  IconPlayerStopFilled,
  IconX,
} from '@tabler/icons-react';
import {
  BaseActionIcon,
  BaseBox,
  BaseFileButton,
  BaseGroup,
  BaseText,
  BaseTextarea,
  BaseTooltip,
  useBaseUncontrolled,
} from '@texo/ui';
import {
  type DragEvent,
  type FormEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react';

import classes from './prompt-input.module.css';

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
export function TexoPromptInput({
  onSubmit,
  value,
  onChange,
  status = 'ready',
  onStop,
  placeholder = 'Send a message',
  allowAttachments = false,
  accept,
  attachments,
  onAttachmentsChange,
  tools,
  disabled = false,
  label = 'Message',
}: TexoPromptInputProps) {
  const [text, setText] = useBaseUncontrolled({
    value,
    defaultValue: '',
    finalValue: '',
    onChange,
  });
  const [files, setFiles] = useBaseUncontrolled<File[]>({
    value: attachments,
    defaultValue: [],
    finalValue: [],
    onChange: onAttachmentsChange,
  });
  const [dragging, setDragging] = useState(false);
  const composing = useRef(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const busy = status === 'submitted' || status === 'streaming';
  const canSend =
    !disabled && !busy && (text.trim() !== '' || files.length > 0);

  const send = () => {
    if (!canSend) return;
    onSubmit({ text: text.trim(), files });
    setText('');
    if (files.length) setFiles([]);
  };
  const attach = (added: File[]) => {
    const accepted = added.filter((file) => accepts(file, accept));
    if (accepted.length) setFiles([...files, ...accepted]);
  };
  const remove = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
    input.current?.focus();
  };
  const dropZone =
    allowAttachments && !disabled
      ? {
          onDragOver: (event: DragEvent) => {
            if (!event.dataTransfer.types.includes('Files')) return;
            event.preventDefault();
            setDragging(true);
          },
          onDragLeave: (event: DragEvent) => {
            if (
              !event.currentTarget.contains(event.relatedTarget as Node | null)
            )
              setDragging(false);
          },
          onDrop: (event: DragEvent) => {
            event.preventDefault();
            setDragging(false);
            attach(Array.from(event.dataTransfer.files));
          },
        }
      : {};

  return (
    <BaseBox
      component="form"
      className={classes.root}
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        send();
      }}
      {...dropZone}
    >
      {files.length > 0 && (
        <BaseGroup
          gap="xs"
          className={classes.files}
          aria-label="Attached files"
          role="list"
        >
          {files.map((file, index) => (
            <BaseGroup
              key={`${file.name}-${index}`}
              gap="2xs"
              wrap="nowrap"
              className={classes.file}
              role="listitem"
            >
              <BaseBox className={classes.fileIcon}>{fileIcon(file)}</BaseBox>
              <BaseText size="sm" truncate className={classes.fileName}>
                {file.name}
              </BaseText>
              <BaseActionIcon
                variant="subtle"
                color="gray"
                size="md"
                radius="xl"
                aria-label={`Remove ${file.name}`}
                onClick={() => remove(index)}
                disabled={disabled}
              >
                <IconX size={16} />
              </BaseActionIcon>
            </BaseGroup>
          ))}
        </BaseGroup>
      )}
      <BaseTextarea
        ref={input}
        aria-label={label}
        variant="unstyled"
        autosize
        minRows={2}
        maxRows={8}
        classNames={{ input: classes.input }}
        placeholder={placeholder}
        value={text}
        disabled={disabled}
        onChange={(event) => setText(event.currentTarget.value)}
        onCompositionStart={() => {
          composing.current = true;
        }}
        onCompositionEnd={() => {
          composing.current = false;
        }}
        onKeyDown={(event) => {
          if (
            event.key !== 'Enter' ||
            event.shiftKey ||
            composing.current ||
            event.nativeEvent.isComposing
          )
            return;
          event.preventDefault();
          send();
        }}
      />
      <BaseGroup justify="space-between" gap="xs" wrap="nowrap">
        <BaseGroup gap="2xs" wrap="nowrap" className={classes.tools}>
          {allowAttachments && (
            <BaseFileButton
              onChange={attach}
              multiple
              accept={accept}
              disabled={disabled}
            >
              {(props) => (
                <BaseTooltip label="Attach files">
                  <BaseActionIcon
                    {...props}
                    variant="subtle"
                    color="gray"
                    size="md"
                    aria-label="Attach files"
                  >
                    <IconPaperclip size={16} />
                  </BaseActionIcon>
                </BaseTooltip>
              )}
            </BaseFileButton>
          )}
          {tools}
        </BaseGroup>
        {busy && onStop ? (
          <BaseTooltip label="Stop">
            <BaseActionIcon
              type="button"
              variant="filled"
              radius="xl"
              size="md"
              aria-label="Stop"
              onClick={onStop}
            >
              <IconPlayerStopFilled size={16} />
            </BaseActionIcon>
          </BaseTooltip>
        ) : (
          <BaseTooltip label="Send (Enter)">
            <BaseActionIcon
              type="submit"
              variant="filled"
              radius="xl"
              size="md"
              aria-label="Send message"
              disabled={!canSend}
              loading={busy}
            >
              <IconArrowUp size={16} />
            </BaseActionIcon>
          </BaseTooltip>
        )}
      </BaseGroup>
    </BaseBox>
  );
}

function fileIcon(file: File) {
  const name = file.name.toLowerCase();
  if (file.type.startsWith('image/')) return <IconPhoto size={16} />;
  if (file.type === 'application/pdf' || name.endsWith('.pdf'))
    return <IconFileTypePdf size={16} />;
  if (
    /\.(csv|xlsx?|ods|tsv)$/.test(name) ||
    file.type.includes('spreadsheet') ||
    file.type === 'text/csv'
  )
    return <IconFileSpreadsheet size={16} />;
  return <IconFileText size={16} />;
}

/** Whether a file matches an `accept` list (`image/*,.pdf,text/csv`), as the file picker would. */
function accepts(file: File, accept: string | undefined) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  return accept.split(',').some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}
