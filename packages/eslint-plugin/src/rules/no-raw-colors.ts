import type { TSESTree } from '@typescript-eslint/utils';
import {
  attrLeaves,
  createRule,
  has,
  isStyleAttr,
  jsxAttrName,
  literalContext,
  literalText,
  table,
} from '../util.ts';

/** CSS named colors (CSS Color 4), minus `transparent`/`currentColor`, which carry no hue choice. */
const NAMED_COLORS = table(
  (
    'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood ' +
    'cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray ' +
    'darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen ' +
    'darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue ' +
    'firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew ' +
    'hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan ' +
    'lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray ' +
    'lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue ' +
    'mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred ' +
    'midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid ' +
    'palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple ' +
    'rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue ' +
    'slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white ' +
    'whitesmoke yellow yellowgreen'
  ).split(' '),
);

/** CSS keys whose value is (or contains) a color. */
const COLOR_KEY =
  /color|background|border|outline|fill|stroke|shadow|caret|accent|^bg$/i;

/** Props whose string values are never colors (`href="#add"` is an anchor, not hex). */
const NON_COLOR_PROPS = table([
  'href',
  'to',
  'id',
  'key',
  'name',
  'value',
  'defaultValue',
  'placeholder',
  'label',
  'title',
  'alt',
]);

const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i;
const HEX_ONLY = /^#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})$/i;
const COLOR_FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
const COLOR_FN_ONLY = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;

type MessageIds = 'rawColor';

export const noRawColors = createRule<[], MessageIds>({
  name: 'no-raw-colors',
  meta: {
    type: 'problem',
    docs: {
      description:
        'Use theme colors instead of hex, rgb()/hsl()/oklch() and CSS named colors.',
    },
    schema: [],
    messages: {
      rawColor:
        'Raw color \'{{value}}\'. Use a theme color name (color="grape", c="dimmed", bg="teal.1") or var(--mantine-color-...) so the theme can restyle it.',
    },
  },
  defaultOptions: [],
  create(context) {
    const report = (node: TSESTree.Node, value: string) =>
      context.report({
        node,
        messageId: 'rawColor',
        data: { value: value.length > 40 ? `${value.slice(0, 40)}...` : value },
      });

    /** Raw CSS: hex or a color function anywhere, named colors under a color key. */
    const checkCss = (
      node: TSESTree.Node,
      text: string,
      key: string | undefined,
    ) => {
      if (HEX.test(text) || COLOR_FN.test(text)) return report(node, text);
      if (
        key &&
        COLOR_KEY.test(key) &&
        text
          .toLowerCase()
          .split(/[\s,()]+/)
          .some((word) => has(NAMED_COLORS, word))
      ) {
        report(node, text);
      }
    };

    /** A Mantine prop or plain value: palette names are tokens, only whole hex or color() values are raw. */
    const checkValue = (node: TSESTree.Node, text: string) => {
      const trimmed = text.trim();
      if (HEX_ONLY.test(trimmed) || COLOR_FN_ONLY.test(trimmed))
        report(node, text);
    };

    const checkLiteral = (
      node: TSESTree.Literal | TSESTree.TemplateLiteral,
    ) => {
      const text = literalText(node);
      if (text === undefined || text === '') return;
      const where = literalContext(node);
      if (where.inPropAttr) return; // judged from the JSXAttribute
      if (where.inStyle) checkCss(node, text, where.cssKey);
      else if (
        where.directValue &&
        where.cssKey &&
        COLOR_KEY.test(where.cssKey)
      )
        checkValue(node, text);
    };

    return {
      Literal: checkLiteral,
      TemplateLiteral: checkLiteral,
      JSXAttribute(node) {
        if (isStyleAttr(node) || has(NON_COLOR_PROPS, jsxAttrName(node)))
          return;
        for (const leaf of attrLeaves(node)) {
          if (typeof leaf.value === 'string') checkValue(leaf.node, leaf.value);
        }
      },
    };
  },
});
