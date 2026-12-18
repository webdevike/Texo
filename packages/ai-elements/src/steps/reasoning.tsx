// Adapted from shadcn/ui AI Elements Reasoning (https://ui.shadcn.com/docs/ai-elements/base/reasoning), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconBrain } from '@tabler/icons-react';
import { TexoStreamingMarkdown } from '@texo/markdown';
import { useState, type ReactNode } from 'react';

import { TexoTraceStep } from '../trace';
import type { TexoReasoningPart } from '../ui-message';
import { formatSeconds, useAutoOpen } from './shared';

export interface TexoReasoningProps {
  /** The thinking so far, as markdown; pass the whole text on every update while it streams. */
  text?: string;
  /** An AI SDK `reasoning` part, used for `text` and for `streaming` when those are not set. */
  part?: TexoReasoningPart;
  /** The model is still thinking: the line reads "Thinking", spins and opens; with `part`, a part that is not streaming overrides it. */
  streaming?: boolean;
  /** How long it thought, in seconds; when omitted it is measured from when `streaming` turned on to when it turned off. */
  duration?: number;
  /** A Tabler icon at size 16 shown once it finished thinking. */
  icon?: ReactNode;
  /** Controlled expanded state; when omitted the line opens while it streams and closes after, unless the reader toggled it. */
  open?: boolean;
  /** Start expanded or collapsed regardless of streaming. */
  defaultOpen?: boolean;
  /** Called when the reader opens or closes the thinking. */
  onOpenChange?: (open: boolean) => void;
}

interface Timing {
  running: boolean;
  startedAt?: number;
  seconds?: number;
}

/** The agent's thinking as it streams: "Thinking" and open while the model thinks, "Thought for 5s" after. */
export function TexoReasoning({
  text,
  part,
  streaming,
  duration,
  icon,
  open,
  defaultOpen,
  onOpenChange,
}: TexoReasoningProps) {
  const body = text ?? part?.text ?? '';
  const running = part
    ? (streaming ?? true) && part.state === 'streaming'
    : !!streaming;

  // Measure the thinking time across renders: start when streaming turns on, stop when it turns off.
  const [timing, setTiming] = useState<Timing>(() => ({
    running,
    startedAt: running ? Date.now() : undefined,
  }));
  if (timing.running !== running) {
    const now = Date.now();
    setTiming(
      running
        ? { running, startedAt: now }
        : {
            running,
            startedAt: timing.startedAt,
            seconds:
              timing.startedAt === undefined
                ? undefined
                : Math.max(1, Math.round((now - timing.startedAt) / 1000)),
          },
    );
  }
  const seconds = duration ?? (running ? undefined : timing.seconds);
  const [opened, setOpened] = useAutoOpen(
    running,
    open,
    defaultOpen,
    onOpenChange,
  );

  const title = running
    ? 'Thinking'
    : seconds === undefined
      ? 'Thought'
      : `Thought for ${formatSeconds(seconds)}`;
  return (
    <TexoTraceStep
      title={title}
      icon={icon ?? <IconBrain size={16} />}
      status={running ? 'running' : 'done'}
      open={opened}
      onOpenChange={setOpened}
    >
      {body.length > 0 && (
        <TexoStreamingMarkdown size="sm" c="dimmed" streaming={running}>
          {body}
        </TexoStreamingMarkdown>
      )}
    </TexoTraceStep>
  );
}
