// Adapted from shadcn/ui AI Elements Terminal (https://ui.shadcn.com/docs/ai-elements/base/terminal), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconCheck, IconCopy, IconTerminal2 } from '@tabler/icons-react';
import {
  BaseActionIcon,
  BaseBadge,
  BaseBox,
  BaseCopyButton,
  BaseGroup,
  BaseText,
  BaseTooltip,
} from '@texo/ui';
import {
  useCallback,
  useRef,
  useState,
  type ReactNode,
  type UIEvent,
} from 'react';

import { TexoTraceStep } from '../trace';
import classes from './references.module.css';
import { formatTexoDuration, stripTexoAnsi } from './utils';

export interface TexoTerminalProps {
  /** The command as typed, shown after a `$` prompt ("pnpm test"). */
  command: string;
  /** Everything the command printed so far; ANSI escape codes are stripped. */
  output?: string;
  /** Set while the command runs: the line spins, opens once output arrives, and the output follows new lines. */
  streaming?: boolean;
  /** The exit code once the command finished; anything but 0 marks it failed. */
  exitCode?: number;
  /** How long the command ran, in milliseconds. */
  duration?: number;
  /** `step` (the default) is a trace line that opens into the output; `panel` is the output block on its own. */
  variant?: 'step' | 'panel';
  /** Line title instead of "Running pnpm test", "Ran pnpm test" or "pnpm test exited with code 1". */
  title?: ReactNode;
  /** Height of the output before it scrolls, in px (256 by default). */
  maxHeight?: number;
  /** Start with the output open (step variant). */
  defaultOpen?: boolean;
  /** Controlled open state (step variant), with `onOpenChange`. */
  open?: boolean;
  /** Called when the line opens or closes (step variant). */
  onOpenChange?: (open: boolean) => void;
}

// How close to the end (in px) still counts as reading the latest output.
const NEAR_END = 24;

function TerminalPanel({
  command,
  text,
  streaming,
  exitCode,
  duration,
  maxHeight,
}: {
  command: string;
  text: string;
  streaming: boolean;
  exitCode?: number;
  duration?: string;
  maxHeight: number;
}) {
  const viewport = useRef<HTMLPreElement>(null);
  const following = useRef(true);
  // While the command streams, keep the newest line in view unless the reader scrolled up.
  const follow = useCallback(
    (content: HTMLElement | null) => {
      if (!content || !streaming) return;
      const observer = new ResizeObserver(() => {
        const el = viewport.current;
        if (el && following.current) el.scrollTop = el.scrollHeight;
      });
      observer.observe(content);
      return () => observer.disconnect();
    },
    [streaming],
  );
  const onScroll = (event: UIEvent<HTMLElement>) => {
    const el = event.currentTarget;
    following.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_END;
  };
  return (
    <BaseBox className={classes.panel}>
      <BaseGroup
        justify="space-between"
        gap="xs"
        px="sm"
        py="2xs"
        wrap="nowrap"
        className={classes.panelHeader}
      >
        <BaseText size="xs" ff="monospace" truncate>
          <BaseText span inherit c="dimmed" aria-hidden>
            ${' '}
          </BaseText>
          {command}
        </BaseText>
        <BaseGroup gap="xs" wrap="nowrap" className={classes.noShrink}>
          {duration && (
            <BaseText size="xs" c="dimmed" className={classes.tabular}>
              {duration}
            </BaseText>
          )}
          {streaming ? (
            <BaseBadge variant="light" color="gray" size="sm">
              Running
            </BaseBadge>
          ) : (
            exitCode !== undefined && (
              <BaseBadge
                variant="light"
                color={exitCode === 0 ? 'teal' : 'red'}
                size="sm"
              >
                Exit {exitCode}
              </BaseBadge>
            )
          )}
          <BaseCopyButton value={text} timeout={1500}>
            {({ copied, copy }) => (
              <BaseTooltip
                label={copied ? 'Copied' : 'Copy output'}
                withArrow
                position="left"
              >
                <BaseActionIcon
                  variant="subtle"
                  color={copied ? 'teal' : 'gray'}
                  size="md"
                  onClick={copy}
                  aria-label={copied ? 'Copied' : 'Copy output'}
                  disabled={!text}
                >
                  {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                </BaseActionIcon>
              </BaseTooltip>
            )}
          </BaseCopyButton>
        </BaseGroup>
      </BaseGroup>
      <BaseBox
        component="pre"
        ref={viewport}
        onScroll={onScroll}
        tabIndex={0}
        aria-label={`Output of ${command}`}
        mah={maxHeight}
        px="sm"
        py="xs"
        className={classes.output}
      >
        <BaseBox
          component="code"
          ref={follow}
          display="block"
          c={text ? undefined : 'dimmed'}
        >
          {text || (streaming ? 'Waiting for output' : 'No output')}
        </BaseBox>
      </BaseBox>
    </BaseBox>
  );
}

/** A command the agent runs, with its exit status and its output as it streams, on a trace line or as a panel. */
export function TexoTerminal({
  command,
  output = '',
  streaming = false,
  exitCode,
  duration,
  variant = 'step',
  title,
  maxHeight = 256,
  defaultOpen = false,
  open,
  onOpenChange,
}: TexoTerminalProps) {
  const text = stripTexoAnsi(output);
  const [userOpen, setUserOpen] = useState<boolean>();
  // Open the line once the first output streams in, then leave it to the reader.
  const [autoOpened, setAutoOpened] = useState(false);
  if (streaming && text && !autoOpened) setAutoOpened(true);
  const time =
    duration === undefined ? undefined : formatTexoDuration(duration);
  const panel = (
    <TerminalPanel
      command={command}
      text={text}
      streaming={streaming}
      exitCode={exitCode}
      duration={variant === 'panel' ? time : undefined}
      maxHeight={maxHeight}
    />
  );
  if (variant === 'panel') return panel;
  const failed = !streaming && exitCode !== undefined && exitCode !== 0;
  const status = streaming ? 'running' : failed ? 'error' : 'done';
  const heading =
    title ??
    (streaming
      ? `Running ${command}`
      : failed
        ? `${command} exited with code ${exitCode}`
        : `Ran ${command}`);
  return (
    <TexoTraceStep
      icon={<IconTerminal2 size={16} />}
      title={heading}
      description={time}
      status={status}
      open={open ?? userOpen ?? (defaultOpen || autoOpened)}
      onOpenChange={(next) => {
        setUserOpen(next);
        onOpenChange?.(next);
      }}
    >
      {panel}
    </TexoTraceStep>
  );
}
