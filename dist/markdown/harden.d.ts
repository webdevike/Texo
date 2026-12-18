import type { Root } from 'hast';
/** Where links and images may point. Unsafe protocols (`javascript:`, `data:`) never render. */
export interface TexoMarkdownSafety {
    /** URL prefixes links may point to, e.g. `['https://docs.example.com/']`. Default `['*']` (any safe URL). */
    allowedLinkPrefixes?: string[];
    /** URL prefixes images may load from. Default `['*']` (any http or https URL). */
    allowedImagePrefixes?: string[];
    /** Origin that relative URLs resolve against before they are checked, e.g. `https://app.example.com`. */
    defaultOrigin?: string;
}
/**
 * Limits links and images to allowed URL prefixes, after sanitizing (the role rehype-harden plays
 * in vercel/streamdown, in a few lines). A blocked link keeps its text; a blocked image is removed.
 */
export declare function hardenUrls(safety: TexoMarkdownSafety): (tree: Root) => void;
//# sourceMappingURL=harden.d.ts.map