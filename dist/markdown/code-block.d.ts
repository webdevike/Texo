import type { ReactNode } from 'react';
export interface TexoCodeBlockProps {
    /** The code, shown verbatim. */
    code: string;
    /** Language name shown in the header (`ts`, `bash`); also picks the highlighter grammar. */
    language?: string;
    /** Highlight with `BaseCodeHighlight`, through the app's `BaseCodeHighlightAdapterProvider` adapter (plain text without one). Default `false`. */
    highlight?: boolean;
    /** Extra controls in the header, before the copy button. */
    actions?: ReactNode;
}
/** A code block with its language and a copy button: how markdown, tool output and terminals show code. */
export declare function TexoCodeBlock({ code, language, highlight, actions, }: TexoCodeBlockProps): import("react").JSX.Element;
//# sourceMappingURL=code-block.d.ts.map