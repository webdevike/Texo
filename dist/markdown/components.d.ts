import type { ElementContent } from 'hast';
import type { Components } from 'hast-util-to-jsx-runtime';
import { type TexoSize } from '../index.js';
/** Text of a hast subtree (a code block's source). */
export declare function hastText(node: ElementContent): string;
export interface TexoMarkdownRenderOptions {
    size: TexoSize;
    highlight: boolean;
}
/** hast tag -> Texo component, for one text size. */
export declare function markdownComponents({ size, highlight, }: TexoMarkdownRenderOptions): Components;
//# sourceMappingURL=components.d.ts.map