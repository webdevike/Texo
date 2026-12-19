// After Relay's dot-grid spinner (Relay desktop, chat/Spinner.tsx and activity.css).
import { BaseBox } from '@texo/ui';

import classes from './activity.module.css';

export interface TexoSpinnerProps {
  /** What is working, read by screen readers ("Working", "Running the query"). */
  label?: string;
}

/**
 * Nine dots in a 3 by 3 grid brightening in a diagonal wave: the working sign of an activity row. Takes the text color
 * around it; still under reduced motion.
 */
export function TexoSpinner({ label = 'Working' }: TexoSpinnerProps) {
  return (
    <BaseBox
      component="span"
      className={classes.dots}
      role="img"
      aria-label={label}
    >
      {Array.from({ length: 9 }, (_, i) => (
        // activity.module.css sets each dot's place in the wave.
        <span key={i} />
      ))}
    </BaseBox>
  );
}
