// Adapted from shadcn/ui AI Elements Checkpoint (https://ui.shadcn.com/docs/ai-elements/base/checkpoint), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconBookmark } from '@tabler/icons-react';
import {
  BaseButton,
  BaseDivider,
  BaseGroup,
  BaseText,
  BaseTooltip,
} from '@texo/ui';
import type { ReactNode } from 'react';

import classes from './checkpoint.module.css';

export interface TexoCheckpointProps {
  /** What the thread looked like at this point ("Invoice report drafted"). */
  label: ReactNode;
  /** When it was saved ("2:14 PM"), shown after the label. */
  time?: ReactNode;
  /** Restores the thread to this point; without it the checkpoint is only a marker. */
  onRestore?: () => void;
  /** Text of the restore button. Default `Restore`. */
  restoreLabel?: string;
  /** Explains what restoring does, shown on the restore button's hover and focus. */
  tooltip?: ReactNode;
  /** A Tabler icon at size 16. Default a bookmark. */
  icon?: ReactNode;
}

/**
 * A point in the conversation the person can return to: a quiet divider with a label, its time
 * and a Restore button that drops every later turn.
 */
export function TexoCheckpoint({
  label,
  time,
  onRestore,
  restoreLabel = 'Restore',
  tooltip,
  icon = <IconBookmark size={16} />,
}: TexoCheckpointProps) {
  const button = onRestore && (
    <BaseButton
      variant="default"
      radius="xl"
      size="compact-sm"
      fw={500}
      onClick={onRestore}
      aria-label={
        typeof label === 'string' ? `${restoreLabel} to ${label}` : undefined
      }
    >
      {restoreLabel}
    </BaseButton>
  );

  return (
    <BaseDivider
      className={classes.root}
      labelPosition="center"
      label={
        <BaseGroup gap="xs" wrap="nowrap" className={classes.label}>
          <BaseGroup gap="2xs" wrap="nowrap" className={classes.text}>
            <BaseText span className={classes.icon} c="dimmed">
              {icon}
            </BaseText>
            <BaseText size="xs" c="dimmed" fw={500} truncate>
              {label}
            </BaseText>
            {time && (
              <BaseText size="xs" c="dimmed" className={classes.time}>
                {time}
              </BaseText>
            )}
          </BaseGroup>
          {button &&
            (tooltip ? (
              <BaseTooltip label={tooltip}>{button}</BaseTooltip>
            ) : (
              button
            ))}
        </BaseGroup>
      }
    />
  );
}
