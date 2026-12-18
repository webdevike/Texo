import type { ElementContent } from 'hast';
import { toJsxRuntime, type Components } from 'hast-util-to-jsx-runtime';
import { BaseStack, type BaseBoxProps, type TexoSize } from '@texo/ui';
import { memo, useMemo, useState } from 'react';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';

import {
  createMarkdownCache,
  hasDefinitions,
  parseMarkdownBlocks,
  type TexoMarkdownBlock,
} from './blocks';
import type { TexoMarkdownSafety } from './harden';
import { markdownComponents } from './components';
import classes from './markdown.module.css';
import { repairMarkdown, type TexoMarkdownRepairOptions } from './repair';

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

interface BlockProps {
  block: TexoMarkdownBlock;
  components: Partial<Components>;
  /** The document has reference definitions, so a block can change without its source changing. */
  volatile: boolean;
}

const MarkdownBlock = memo(
  function MarkdownBlock({ block, components }: BlockProps) {
    return toJsxRuntime(
      { type: 'root', children: block.nodes as ElementContent[] },
      {
        Fragment,
        jsx,
        jsxs,
        components,
        passNode: true,
        ignoreInvalidStyle: true,
      },
    );
  },
  (prev, next) =>
    prev.components === next.components &&
    (prev.block === next.block ||
      (!next.volatile && prev.block.source === next.block.source)),
);

/**
 * GitHub-flavored markdown rendered with Texo components, safe for model output and for streaming:
 * half-written markdown is completed (remend), HTML is dropped, links and images are sanitized and
 * limited to allowed prefixes, and only the block that changed re-renders while text streams in.
 */
export const TexoStreamingMarkdown = memo(function TexoStreamingMarkdown({
  children,
  streaming = false,
  size = 'sm',
  c,
  highlight = false,
  repair,
  allowedLinkPrefixes,
  allowedImagePrefixes,
  defaultOrigin,
}: TexoStreamingMarkdownProps) {
  const [cache] = useState(createMarkdownCache);
  const text = streaming ? repairMarkdown(children, repair) : children;
  const safetyKey = JSON.stringify([
    allowedLinkPrefixes,
    allowedImagePrefixes,
    defaultOrigin,
  ]);
  const blocks = useMemo(
    () =>
      parseMarkdownBlocks(
        text,
        { allowedLinkPrefixes, allowedImagePrefixes, defaultOrigin },
        cache,
      ),
    // The prefix arrays are compared by value (safetyKey), so inline literals do not re-parse.
    [text, safetyKey, cache],
  );
  const components = useMemo(
    () => markdownComponents({ size, highlight }),
    [size, highlight],
  );
  const volatile = hasDefinitions(text);
  return (
    <BaseStack
      gap="sm"
      fz={size}
      c={c}
      className={classes.root}
      data-markdown
      data-streaming={streaming || undefined}
    >
      {blocks.map((block, i) => (
        <MarkdownBlock
          key={i}
          block={block}
          components={components}
          volatile={volatile}
        />
      ))}
    </BaseStack>
  );
});
