import { type BaseBoxProps, type TexoSize } from '../index.js';
import type { TexoMarkdownSafety } from './harden';
import { type TexoMarkdownRepairOptions } from './repair';
export interface TexoStreamingMarkdownProps extends TexoMarkdownSafety {
    /** The markdown. While `streaming`, pass the whole text so far on every update. */
    children: string;
    /** The text is still arriving: complete half-written markdown so it never renders broken. Default `false`. */
    streaming?: boolean;
    /** Body text size; headings scale from it. Default `sm`. */
    size?: TexoSize;
    /** Text color (theme name), e.g. `dimmed` for reasoning. */
    c?: BaseBoxProps['c'];
    /** Highlight code blocks with `BaseCodeHighlight` (the app's code highlight adapter). Default `false`. */
    highlight?: boolean;
    /** Which incomplete constructs to complete while streaming (remend options). */
    repair?: TexoMarkdownRepairOptions;
}
/**
 * GitHub-flavored markdown rendered with Texo components, safe for model output and for streaming:
 * half-written markdown is completed (remend), HTML is dropped, links and images are sanitized and
 * limited to allowed prefixes, and only the block that changed re-renders while text streams in.
 */
export declare const TexoStreamingMarkdown: import("react").MemoExoticComponent<({ children, streaming, size, c, highlight, repair, allowedLinkPrefixes, allowedImagePrefixes, defaultOrigin, }: TexoStreamingMarkdownProps) => import("react").JSX.Element>;
//# sourceMappingURL=texo-streaming-markdown.d.ts.map