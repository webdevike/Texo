import type { Element, ElementContent } from 'hast';
import type { Components } from 'hast-util-to-jsx-runtime';
import {
  BaseAnchor,
  BaseBlockquote,
  BaseCheckbox,
  BaseCode,
  BaseDivider,
  BaseImage,
  BaseList,
  BaseTable,
  BaseText,
  BaseTitle,
  type TexoSize,
} from '@texo/ui';
import type { ReactNode } from 'react';

import { TexoCodeBlock } from './code-block';
import classes from './markdown.module.css';

/** Text of a hast subtree (a code block's source). */
export function hastText(node: ElementContent): string {
  if (node.type === 'text') return node.value;
  if (node.type === 'element') return node.children.map(hastText).join('');
  return '';
}

const classList = (node: Element | undefined): string[] => {
  const value: unknown = node?.properties.className;
  return Array.isArray(value)
    ? value.map(String)
    : typeof value === 'string'
      ? value.split(' ')
      : [];
};
const childElement = (node: Element | undefined, tagName: string) =>
  node?.children.find(
    (c: ElementContent): c is Element =>
      c.type === 'element' && c.tagName === tagName,
  );

const align = (node: Element | undefined) => {
  const value = node?.properties.align;
  return value === 'left' || value === 'center' || value === 'right'
    ? value
    : undefined;
};

type TitleSize = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
/** Heading sizes one step below page titles: markdown headings sit inside a page or a message. */
const HEADING: Record<TexoSize, TitleSize[]> = {
  xs: ['h5', 'h6', 'h6', 'h6', 'h6', 'h6'],
  sm: ['h4', 'h5', 'h6', 'h6', 'h6', 'h6'],
  md: ['h3', 'h4', 'h5', 'h6', 'h6', 'h6'],
  lg: ['h2', 'h3', 'h4', 'h5', 'h6', 'h6'],
  xl: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
};

export interface TexoMarkdownRenderOptions {
  size: TexoSize;
  highlight: boolean;
}

/** hast tag -> Texo component, for one text size. */
export function markdownComponents({
  size,
  highlight,
}: TexoMarkdownRenderOptions): Components {
  const heading = (order: 1 | 2 | 3 | 4 | 5 | 6) =>
    function Heading({ children }: { children?: ReactNode }) {
      return (
        <BaseTitle order={order} size={HEADING[size][order - 1]}>
          {children}
        </BaseTitle>
      );
    };
  return {
    h1: heading(1),
    h2: heading(2),
    h3: heading(3),
    h4: heading(4),
    h5: heading(5),
    h6: heading(6),
    p: ({ children }) => (
      <BaseText inherit className={classes.paragraph}>
        {children}
      </BaseText>
    ),
    a: ({ href, title, children }) =>
      href ? (
        <BaseAnchor
          href={href}
          title={title}
          target="_blank"
          rel="noopener noreferrer"
          inherit
          underline="always"
        >
          {children}
        </BaseAnchor>
      ) : (
        <span>{children}</span>
      ),
    ul: ({ children, node }) => (
      <BaseList
        size={size}
        spacing="2xs"
        withPadding
        listStyleType={
          classList(node).includes('contains-task-list') ? 'none' : undefined
        }
        className={classes.list}
      >
        {children}
      </BaseList>
    ),
    ol: ({ children, start }) => (
      <BaseList
        type="ordered"
        size={size}
        spacing="2xs"
        withPadding
        start={start}
        className={classes.list}
      >
        {children}
      </BaseList>
    ),
    li: ({ children, node }) => {
      if (!classList(node).includes('task-list-item'))
        return (
          <BaseList.Item className={classes.item}>{children}</BaseList.Item>
        );
      const box = childElement(node, 'input');
      return (
        <BaseList.Item className={classes.item}>
          <BaseCheckbox
            readOnly
            checked={!!box?.properties.checked}
            size="xs"
            label={children}
            classNames={{ label: classes.taskLabel }}
          />
        </BaseList.Item>
      );
    },
    // Task list markers render as the item's checkbox (see `li`).
    input: () => null,
    blockquote: ({ children }) => (
      <BaseBlockquote color="gray" p="sm" className={classes.quote}>
        {children}
      </BaseBlockquote>
    ),
    hr: () => <BaseDivider />,
    img: ({ src, alt, title }) =>
      src ? (
        <BaseImage
          src={src}
          alt={alt ?? ''}
          title={title}
          radius="md"
          w="auto"
          maw="100%"
          loading="lazy"
        />
      ) : null,
    table: ({ children }) => (
      <BaseTable.ScrollContainer minWidth={256} type="native">
        <BaseTable
          withTableBorder
          withColumnBorders
          verticalSpacing="xs"
          fz={size}
        >
          {children}
        </BaseTable>
      </BaseTable.ScrollContainer>
    ),
    thead: ({ children }) => <BaseTable.Thead>{children}</BaseTable.Thead>,
    tbody: ({ children }) => <BaseTable.Tbody>{children}</BaseTable.Tbody>,
    tr: ({ children }) => <BaseTable.Tr>{children}</BaseTable.Tr>,
    th: ({ children, node }) => (
      <BaseTable.Th ta={align(node)}>{children}</BaseTable.Th>
    ),
    td: ({ children, node }) => (
      <BaseTable.Td ta={align(node)}>{children}</BaseTable.Td>
    ),
    code: ({ children }) => (
      <BaseCode className={classes.inlineCode}>{children}</BaseCode>
    ),
    pre: ({ node }) => {
      const code = childElement(node, 'code');
      const language = classList(code)
        .find((c) => c.startsWith('language-'))
        ?.slice('language-'.length);
      // The final newline of a fenced block is not part of the code.
      return (
        <TexoCodeBlock
          code={code ? hastText(code).replace(/\n$/, '') : ''}
          language={language}
          highlight={highlight}
        />
      );
    },
  };
}
