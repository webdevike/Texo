// Adapted from shadcn/ui AI Elements Stack Trace (https://ui.shadcn.com/docs/ai-elements/base/stack-trace), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import {
  IconCheck,
  IconCircleX,
  IconCopy,
  IconFileCode,
  IconStack2,
} from '@tabler/icons-react';
import {
  BaseActionIcon,
  BaseBox,
  BaseCopyButton,
  BaseGroup,
  BaseText,
  BaseTooltip,
} from '@texo/ui';

import { TexoTrace, TexoTraceStep } from '../trace';
import classes from './references.module.css';
import {
  formatTexoStackFrame,
  parseTexoStack,
  type TexoStackFrame,
} from './stack';

export interface TexoStackTraceProps {
  /** The stack as printed (`error.stack`, or a failed tool's `errorText`), parsed with `parseTexoStack`. */
  stack?: string;
  /** Frames to show instead of the ones parsed from `stack`. */
  frames?: readonly TexoStackFrame[];
  /** Error class for the header ("TypeError"), instead of the one parsed from `stack`. */
  name?: string;
  /** Error message for the header, instead of the one parsed from `stack`. */
  message?: string;
  /** Link for one of your frames, such as the file at that line in your repository browser; frames without one stay plain lines. */
  getFrameHref?: (frame: TexoStackFrame) => string | undefined;
  /** Start with the frames open. */
  defaultOpen?: boolean;
  /** Controlled open state, with `onOpenChange`. */
  open?: boolean;
  /** Called when the frames open or close. */
  onOpenChange?: (open: boolean) => void;
}

/** The directory every file sits under ("/srv/invoice-audit/jobs/"), or '' when they share only the filesystem root. */
function commonDirectory(files: string[]) {
  const [first, ...rest] = files.map((file) => file.split('/').slice(0, -1));
  let length = first.length;
  for (const dirs of rest) {
    let i = 0;
    while (i < length && i < dirs.length && dirs[i] === first[i]) i++;
    length = i;
  }
  const shared = first.slice(0, length);
  return shared.filter(Boolean).length > 0 ? `${shared.join('/')}/` : '';
}

/** A failed tool call as an error line that opens into its stack frames, your own code first. */
export function TexoStackTrace({
  stack,
  frames,
  name,
  message,
  getFrameHref,
  defaultOpen,
  open,
  onOpenChange,
}: TexoStackTraceProps) {
  const parsed = stack ? parseTexoStack(stack) : undefined;
  const errorName = name ?? parsed?.name;
  const errorMessage = message ?? parsed?.message;
  const all = frames ?? parsed?.frames ?? [];
  const own = all.filter((frame) => !frame.internal);
  const internal = all.filter((frame) => frame.internal);
  // Your frames share a project root ("/srv/invoice-audit/"); drop it so file and line stay readable.
  const root =
    own.length > 1 ? commonDirectory(own.map((frame) => frame.file)) : '';
  const error = [errorName, errorMessage].filter(Boolean).join(': ') || 'Error';
  const copyText =
    stack ??
    [error, ...all.map((frame) => `    ${formatTexoStackFrame(frame)}`)].join(
      '\n',
    );
  return (
    <TexoTraceStep
      icon={<IconCircleX size={16} />}
      title={`Failed: ${error.split('\n')[0]}`}
      status="error"
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
    >
      <BaseBox className={classes.panel}>
        <BaseGroup
          justify="space-between"
          align="flex-start"
          gap="xs"
          pl="sm"
          pr="2xs"
          py="2xs"
          wrap="nowrap"
          className={classes.panelHeader}
        >
          <BaseText
            size="xs"
            className={`${classes.mono} ${classes.danger} ${classes.errorText}`}
            py="2xs"
          >
            {error}
          </BaseText>
          <BaseCopyButton value={copyText} timeout={1500}>
            {({ copied, copy }) => (
              <BaseTooltip
                label={copied ? 'Copied' : 'Copy stack'}
                withArrow
                position="left"
              >
                <BaseActionIcon
                  variant="subtle"
                  color={copied ? 'teal' : 'gray'}
                  size="md"
                  onClick={copy}
                  aria-label={copied ? 'Copied' : 'Copy stack'}
                  className={classes.noShrink}
                >
                  {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                </BaseActionIcon>
              </BaseTooltip>
            )}
          </BaseCopyButton>
        </BaseGroup>
        {all.length > 0 && (
          <BaseBox px="sm" py="xs">
            <TexoTrace>
              {own.map((frame, index) => (
                <TexoTraceStep
                  key={index}
                  icon={<IconFileCode size={16} />}
                  title={
                    <>
                      {frame.fn ?? 'anonymous'}{' '}
                      <BaseText
                        span
                        inherit
                        className={classes.mono}
                        title={frame.file}
                      >
                        {[
                          frame.file.slice(root.length),
                          frame.line,
                          frame.column,
                        ]
                          .filter((part) => part !== undefined)
                          .join(':')}
                      </BaseText>
                    </>
                  }
                  href={getFrameHref?.(frame)}
                />
              ))}
              {internal.length > 0 && (
                <TexoTraceStep
                  icon={<IconStack2 size={16} />}
                  title={`${internal.length} framework ${internal.length === 1 ? 'frame' : 'frames'}`}
                >
                  <BaseBox
                    component="ol"
                    className={`${classes.frames} ${classes.mono}`}
                    fz="xs"
                    c="dimmed"
                  >
                    {internal.map((frame, index) => (
                      <BaseBox
                        component="li"
                        key={index}
                        className={classes.frameLine}
                      >
                        {formatTexoStackFrame(frame)}
                      </BaseBox>
                    ))}
                  </BaseBox>
                </TexoTraceStep>
              )}
            </TexoTrace>
          </BaseBox>
        )}
      </BaseBox>
    </TexoTraceStep>
  );
}
