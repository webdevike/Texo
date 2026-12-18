import { IconCheck, IconCopy } from '@tabler/icons-react';
import { BaseActionIcon, BaseBox, BaseCode, BaseCopyButton, BaseGroup, BaseText, BaseTooltip } from '@texo/ui';
import { lazy, Suspense, type ReactNode } from 'react';

import classes from './markdown.module.css';

// Loaded on first use only: highlighting stays out of the bundle until a block asks for it.
// It highlights with the app's `BaseCodeHighlightAdapterProvider` adapter (plain text without one).
const LazyCodeHighlight = lazy(() => import('@mantine/code-highlight').then((m) => ({ default: m.CodeHighlight })));

export interface TexoCodeBlockProps {
  /** The code, shown verbatim. */
  code: string;
  /** Language name shown in the header (`ts`, `bash`); also picks the highlighter grammar. */
  language?: string;
  /** Highlight with `@mantine/code-highlight`, loaded lazily on first use. Default `false`. */
  highlight?: boolean;
  /** Extra controls in the header, before the copy button. */
  actions?: ReactNode;
}

/** A code block with its language and a copy button: how markdown, tool output and terminals show code. */
export function TexoCodeBlock({ code, language, highlight = false, actions }: TexoCodeBlockProps) {
  const plain = (
    <BaseCode block className={classes.code}>
      {code}
    </BaseCode>
  );
  return (
    <BaseBox className={classes.codeBlock} data-language={language}>
      <BaseGroup justify="space-between" gap="xs" px="sm" py="2xs" className={classes.codeHeader} wrap="nowrap">
        <BaseText size="xs" c="dimmed" ff="monospace" truncate>
          {language || 'text'}
        </BaseText>
        <BaseGroup gap="2xs" wrap="nowrap">
          {actions}
          <BaseCopyButton value={code} timeout={1500}>
            {({ copied, copy }) => (
              <BaseTooltip label={copied ? 'Copied' : 'Copy code'} withArrow position="left">
                <BaseActionIcon variant="subtle" color={copied ? 'teal' : 'gray'} size="md" onClick={copy} aria-label={copied ? 'Copied' : 'Copy code'}>
                  {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                </BaseActionIcon>
              </BaseTooltip>
            )}
          </BaseCopyButton>
        </BaseGroup>
      </BaseGroup>
      {highlight ? (
        <Suspense fallback={plain}>
          <LazyCodeHighlight code={code} language={language} withCopyButton={false} className={classes.highlight} />
        </Suspense>
      ) : (
        plain
      )}
    </BaseBox>
  );
}
