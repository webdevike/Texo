import type { TSESTree } from '@typescript-eslint/utils';
import {
  attrLeaves,
  createRule,
  has,
  isStyleAttr,
  jsxAttrName,
  literalContext,
  literalText,
  numericValue,
  table,
} from '../util.ts';

/** Mantine spacing props: a theme spacing token or 0. */
const SPACING_PROPS = table([
  'm',
  'mt',
  'mb',
  'ml',
  'mr',
  'ms',
  'me',
  'mx',
  'my',
  'p',
  'pt',
  'pb',
  'pl',
  'pr',
  'ps',
  'pe',
  'px',
  'py',
  'gap',
  'rowGap',
  'columnGap',
  'spacing',
  'verticalSpacing',
  'horizontalSpacing',
]);
const SPACING_TOKENS = table(['2xs', 'xs', 'sm', 'md', 'lg', 'xl']);
const MARGIN_PROP = /^m[tblrsexy]?$/;

const FONT_SIZE_PROPS = table(['fz', 'fs']);
const FONT_SIZE_TOKENS = table([
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'inherit',
]);

const RADIUS_TOKENS = table(['xs', 'sm', 'md', 'lg', 'xl']);

/** CSS properties whose numbers are unitless, so `{ zIndex: 2 }` is not a pixel value. */
const UNITLESS_CSS = table([
  'zIndex',
  'opacity',
  'flex',
  'flexGrow',
  'flexShrink',
  'order',
  'fontWeight',
  'lineHeight',
  'zoom',
  'gridRow',
  'gridColumn',
  'gridRowStart',
  'gridRowEnd',
  'gridColumnStart',
  'gridColumnEnd',
  'aspectRatio',
  'animationIterationCount',
  'columnCount',
  'fillOpacity',
  'strokeOpacity',
  'scale',
  'lineClamp',
  'WebkitLineClamp',
]);

/** A length in px, rem or em (`12px`, `1.5rem`, `calc(100% - 8px)`). */
const RAW_UNIT = /(?:^|[^\w-])-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em)\b/i;

type MessageIds =
  | 'spacingToken'
  | 'fontSizeToken'
  | 'radiusToken'
  | 'rawUnit'
  | 'rawNumber';

export const noRawPx = createRule<[], MessageIds>({
  name: 'no-raw-px',
  meta: {
    type: 'problem',
    docs: {
      description:
        'Use theme spacing, font size and radius tokens instead of pixel, rem and em values.',
    },
    schema: [],
    messages: {
      spacingToken:
        "{{prop}}={{value}} is a raw size. Use a spacing token ('2xs', 'xs', 'sm', 'md', 'lg', 'xl') or 0.",
      fontSizeToken:
        "{{prop}}={{value}} is a raw font size. Use a size token ('xs', 'sm', 'md', 'lg', 'xl').",
      radiusToken:
        "radius={{value}} is a raw radius. Use a radius token ('xs', 'sm', 'md', 'lg', 'xl') or 0.",
      rawUnit:
        '\'{{value}}\' is a raw length. Use a Mantine prop with a token (gap="md", p="lg") or var(--mantine-spacing-...).',
      rawNumber:
        '{{key}}: {{value}} is a raw pixel value. Use a token prop (p="md", gap="sm") or var(--mantine-spacing-...).',
    },
  },
  defaultOptions: [],
  create(context) {
    const isVar = (text: string) => text.trim().startsWith('var(');

    const checkToken = (
      node: TSESTree.Node,
      prop: string,
      value: string | number,
      tokens: Record<string, true>,
      messageId: 'spacingToken' | 'fontSizeToken' | 'radiusToken',
      zeroAllowed: boolean,
    ) => {
      if (typeof value === 'number') {
        if (zeroAllowed && value === 0) return;
      } else {
        const bare = value.trim();
        if (has(tokens, bare) || isVar(bare)) return;
        if (zeroAllowed && bare === '0') return;
        // Mantine accepts negative spacing tokens (`mt="-md"`) and `auto` margins.
        if (messageId === 'spacingToken' && has(tokens, bare.replace(/^-/, '')))
          return;
        if (
          messageId === 'spacingToken' &&
          bare === 'auto' &&
          MARGIN_PROP.test(prop)
        )
          return;
      }
      context.report({
        node,
        messageId,
        data: {
          prop,
          value: typeof value === 'number' ? `{${value}}` : `"${value}"`,
        },
      });
    };

    const checkLiteral = (
      node: TSESTree.Literal | TSESTree.TemplateLiteral,
    ) => {
      const where = literalContext(node);
      if (!where.inStyle) return; // JSX props are judged from the JSXAttribute
      const text = literalText(node, '0');
      if (text !== undefined) {
        if (!isVar(text) && RAW_UNIT.test(text))
          context.report({ node, messageId: 'rawUnit', data: { value: text } });
        return;
      }
      const parent = node.parent;
      const value =
        parent?.type === 'UnaryExpression' ? undefined : numericValue(node);
      if (
        value !== undefined &&
        value !== 0 &&
        where.directValue &&
        !has(UNITLESS_CSS, where.cssKey)
      ) {
        context.report({
          node,
          messageId: 'rawNumber',
          data: { key: where.cssKey ?? 'value', value: String(value) },
        });
      }
    };

    return {
      Literal: checkLiteral,
      TemplateLiteral: checkLiteral,
      UnaryExpression(node) {
        // `margin: -12` reads as one number.
        const value = numericValue(node);
        if (value === undefined) return;
        const where = literalContext(node);
        if (
          where.inStyle &&
          where.directValue &&
          !has(UNITLESS_CSS, where.cssKey)
        ) {
          context.report({
            node,
            messageId: 'rawNumber',
            data: { key: where.cssKey ?? 'value', value: String(value) },
          });
        }
      },
      JSXAttribute(node) {
        if (isStyleAttr(node)) return;
        const prop = jsxAttrName(node);
        for (const { node: leaf, value } of attrLeaves(node, '0')) {
          if (has(SPACING_PROPS, prop))
            checkToken(leaf, prop, value, SPACING_TOKENS, 'spacingToken', true);
          else if (has(FONT_SIZE_PROPS, prop))
            checkToken(
              leaf,
              prop,
              value,
              FONT_SIZE_TOKENS,
              'fontSizeToken',
              false,
            );
          else if (prop === 'radius')
            checkToken(leaf, prop, value, RADIUS_TOKENS, 'radiusToken', true);
          // Dimension props (w, h, size, cols...) take numbers; only unit strings are raw there.
          else if (
            typeof value === 'string' &&
            !isVar(value) &&
            RAW_UNIT.test(value)
          ) {
            context.report({
              node: leaf,
              messageId: 'rawUnit',
              data: { value },
            });
          }
        }
      },
    };
  },
});
