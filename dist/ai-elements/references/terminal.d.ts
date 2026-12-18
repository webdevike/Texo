import { type ReactNode } from 'react';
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
/** A command the agent runs, with its exit status and its output as it streams, on a trace line or as a panel. */
export declare function TexoTerminal({ command, output, streaming, exitCode, duration, variant, title, maxHeight, defaultOpen, open, onOpenChange, }: TexoTerminalProps): import("react").JSX.Element;
//# sourceMappingURL=terminal.d.ts.map