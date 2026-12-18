import { type TexoTokens } from './tokens/index';
/**
 * The workspace persists the framed app's theme tokens under this localStorage key. Apps framed
 * under the same origin read it at boot and follow edits live through `storage` events.
 */
export declare const TEXO_THEME_KEY = "texo.theme";
/** Saved tokens; undefined when absent, invalid, or on the server. */
export declare function readTexoTheme(): TexoTokens | undefined;
export declare function writeTexoTheme(tokens: TexoTokens): void;
/**
 * Follows the workspace's saved theme. Applies it after mount (so server-rendered markup stays
 * deterministic) and on every later `storage` event.
 */
export declare function TexoThemeSync(): null;
//# sourceMappingURL=texo-theme-sync.d.ts.map