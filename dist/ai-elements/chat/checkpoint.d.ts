import type { ReactNode } from 'react';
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
export declare function TexoCheckpoint({ label, time, onRestore, restoreLabel, tooltip, icon, }: TexoCheckpointProps): import("react").JSX.Element;
//# sourceMappingURL=checkpoint.d.ts.map