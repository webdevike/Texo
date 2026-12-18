import type { TexoTraceStatus } from '../trace';
/** Open while `auto` (a step that is running), unless the caller controls it or the reader toggled it. */
export declare function useAutoOpen(auto: boolean, open: boolean | undefined, defaultOpen: boolean | undefined, onOpenChange: ((open: boolean) => void) | undefined): readonly [boolean, (next: boolean) => void];
/** The circle icon for a checklist line: check when done, dot while running, ring when pending, cross on error. */
export declare function statusIcon(status: TexoTraceStatus): import("react").JSX.Element;
/** The verb that starts a run's title in the tense of its status. */
export declare const RUN_VERBS: Record<TexoTraceStatus, string>;
/** `42` -> `42s`, `95` -> `1m 35s`. */
export declare function formatSeconds(seconds: number): string;
/** The status of a group of steps: running while any runs, failed when any failed, else done. */
export declare function rollupStatus(statuses: TexoTraceStatus[]): TexoTraceStatus;
//# sourceMappingURL=shared.d.ts.map