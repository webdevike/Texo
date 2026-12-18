import { type ReactNode } from 'react';
import { type TexoColorScheme, type TexoPresetName, type TexoThemeConfig, type TexoTokens } from './tokens/index';
import { ColorSchemeScript } from './mantine';
/**
 * Inline <head> script for server-rendered apps: sets the color scheme before
 * hydration so the first paint matches the provider's scheme. Not a visual
 * component, hence no Base* alias (the gallery renders those).
 */
export declare const TexoColorSchemeScript: typeof ColorSchemeScript;
export interface TexoThemePreset {
    value: TexoPresetName;
    label: string;
    description: string;
    tokens: TexoTokens;
    config: TexoThemeConfig;
}
/** The named presets, resolved, for pickers. */
export declare const TEXO_THEME_PRESETS: TexoThemePreset[];
export interface TexoThemeContextValue {
    /** The theme file: a preset plus the tokens that differ from it. */
    tokens: TexoTokens;
    /** What the tokens resolve to (read-only; change tokens instead). */
    config: TexoThemeConfig;
    /** Commits a new token set (undoable); `onChange` persists it. */
    setTokens: (update: (tokens: TexoTokens) => TexoTokens) => void;
    /** Starts over from a preset, dropping overrides. */
    applyPreset: (preset: TexoPresetName) => void;
    setColorScheme: (scheme: TexoColorScheme) => void;
    canRedo: boolean;
    canUndo: boolean;
    redo: () => void;
    undo: () => void;
}
/**
 * The root of a Texo app: the Mantine theme from the tokens plus dates, modals and notifications,
 * so `baseModals.open*` and `baseNotifications.show` work anywhere below it.
 */
export interface TexoThemeProviderProps {
    children: ReactNode;
    /** Theme to start from (the app's theme file). Absent = `{ preset: 'calm' }`. */
    tokens?: TexoTokens;
    /** Fires on every committed change (not the seed) so a host can persist it. */
    onChange?: (tokens: TexoTokens) => void;
}
export declare function TexoThemeProvider({ children, tokens, onChange, }: TexoThemeProviderProps): import("react").JSX.Element;
export declare function useTexoTheme(): TexoThemeContextValue;
//# sourceMappingURL=texo-theme-provider.d.ts.map