import {
  IconCircle,
  IconCircleCheck,
  IconCircleDot,
  IconCircleX,
} from '@tabler/icons-react';
import { useState } from 'react';

import type { TexoTraceStatus } from '../trace';

/** Open while `auto` (a step that is running), unless the caller controls it or the reader toggled it. */
export function useAutoOpen(
  auto: boolean,
  open: boolean | undefined,
  defaultOpen: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
) {
  const [choice, setChoice] = useState(defaultOpen);
  const opened = open ?? choice ?? auto;
  const setOpened = (next: boolean) => {
    setChoice(next);
    onOpenChange?.(next);
  };
  return [opened, setOpened] as const;
}

/** The circle icon for a checklist line: check when done, dot while running, ring when pending, cross on error. */
export function statusIcon(status: TexoTraceStatus) {
  if (status === 'done') return <IconCircleCheck size={16} />;
  if (status === 'running') return <IconCircleDot size={16} />;
  if (status === 'error') return <IconCircleX size={16} />;
  return <IconCircle size={16} />;
}

/** The verb that starts a run's title in the tense of its status. */
export const RUN_VERBS: Record<TexoTraceStatus, string> = {
  done: 'Ran',
  running: 'Running',
  error: 'Failed to run',
  pending: 'Waiting to run',
};

/** `42` -> `42s`, `95` -> `1m 35s`. */
export function formatSeconds(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  return s % 60 ? `${m}m ${s % 60}s` : `${m}m`;
}

/** The status of a group of steps: running while any runs, failed when any failed, else done. */
export function rollupStatus(statuses: TexoTraceStatus[]): TexoTraceStatus {
  if (statuses.includes('running')) return 'running';
  if (statuses.includes('error')) return 'error';
  if (statuses.length > 0 && statuses.every((s) => s === 'pending'))
    return 'pending';
  return 'done';
}
