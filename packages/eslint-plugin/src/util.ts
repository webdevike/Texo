import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

/**
 * A rule whose options are merged over `defaultOptions`, like typescript-eslint's `RuleCreator`, but
 * with no runtime imports: Oxlint loads the plugin in apps that install neither ESLint nor TypeScript.
 */
export function createRule<
  Options extends readonly object[],
  MessageIds extends string,
>(rule: {
  name: string;
  meta: Omit<TSESLint.RuleMetaData<MessageIds, unknown, Options>, 'docs'> & {
    docs: { description: string };
  };
  defaultOptions: Options;
  create: (
    context: Readonly<TSESLint.RuleContext<MessageIds, Options>>,
    options: Options,
  ) => TSESLint.RuleListener;
}): TSESLint.RuleModule<MessageIds, Options> {
  const url = `https://github.com/webdevike/Texo/blob/main/packages/eslint-plugin/README.md#${rule.name}`;
  return {
    meta: { ...rule.meta, docs: { ...rule.meta.docs, url } },
    defaultOptions: rule.defaultOptions,
    create: (context) =>
      rule.create(
        context,
        rule.defaultOptions.map((defaults, i) => ({
          ...defaults,
          ...context.options[i],
        })) as unknown as Options,
      ),
  };
}

/** JSX attributes and object keys whose value is raw CSS (Mantine `styles`, `sx`, React `style`). */
const STYLE_KEYS: Record<string, true> = {
  style: true,
  styles: true,
  sx: true,
};

/** Membership in a static `Record<string, true>` table, immune to `Object.prototype` keys. */
export function has(
  table: Record<string, true>,
  key: string | undefined,
): boolean {
  return key !== undefined && table[key] === true;
}

/** Builds a static lookup table from a word list. */
export function table(words: readonly string[]): Record<string, true> {
  return Object.fromEntries(words.map((w) => [w, true as const]));
}

/** A variable holding CSS: `const styles = {...}`, `const cardStyle = {...}`. */
const STYLE_VARIABLE = /^(style|styles|sx)$|Styles?$/;

function keyName(node: TSESTree.Node): string | undefined {
  if (node.type === 'Identifier') return node.name;
  if (node.type === 'Literal' && typeof node.value === 'string')
    return node.value;
  return undefined;
}

export function jsxAttrName(attr: TSESTree.JSXAttribute): string {
  return attr.name.type === 'JSXIdentifier'
    ? attr.name.name
    : `${attr.name.namespace.name}:${attr.name.name.name}`;
}

export function isStyleAttr(attr: TSESTree.JSXAttribute): boolean {
  return has(STYLE_KEYS, jsxAttrName(attr));
}

export interface LiteralContext {
  /** Inside a `style`/`styles`/`sx` attribute, property or style variable. */
  inStyle: boolean;
  /** Key of the nearest object property holding the value (`color` in `{ color: '#fff' }`). */
  cssKey: string | undefined;
  /** Whether that property's value is the node itself (not nested deeper). */
  directValue: boolean;
  /** Under a non-style JSX attribute (those are checked from the attribute itself). */
  inPropAttr: boolean;
}

/** Where a literal sits: style context, nearest property key, or a plain JSX prop. */
export function literalContext(node: TSESTree.Node): LiteralContext {
  const result: LiteralContext = {
    inStyle: false,
    cssKey: undefined,
    directValue: false,
    inPropAttr: false,
  };
  let child: TSESTree.Node = node;
  let keySeen = false;
  for (let p = node.parent; p; child = p, p = p.parent) {
    if (p.type === 'Property') {
      // A literal used as the key itself (`{ '#fff': 1 }`) is not a value.
      if (p.key === child && !p.computed) return result;
      if (!keySeen) {
        keySeen = true;
        result.cssKey = keyName(p.key);
        result.directValue = p.value === child;
      }
      const name = keyName(p.key);
      if (has(STYLE_KEYS, name)) result.inStyle = true;
    } else if (p.type === 'VariableDeclarator') {
      if (p.id.type === 'Identifier' && STYLE_VARIABLE.test(p.id.name))
        result.inStyle = true;
    } else if (p.type === 'JSXAttribute') {
      if (isStyleAttr(p)) result.inStyle = true;
      else if (!result.inStyle) result.inPropAttr = true;
      return result;
    }
  }
  return result;
}

/** Text of a string or template literal; `${...}` parts read as `placeholder`. */
export function literalText(
  node: TSESTree.Node,
  placeholder = '',
): string | undefined {
  if (node.type === 'Literal' && typeof node.value === 'string')
    return node.value;
  if (node.type === 'TemplateLiteral') {
    return node.quasis
      .map((q) => q.value.cooked ?? q.value.raw)
      .join(placeholder);
  }
  return undefined;
}

export type Leaf = { node: TSESTree.Node; value: string | number };

/**
 * The literal values a JSX prop can take: plain values, both branches of
 * `cond ? a : b`, `a || b`, responsive objects `{ base: 'xs', md: 'lg' }` and arrays.
 * Anything computed (variables, calls) is not judged.
 */
export function attrLeaves(
  attr: TSESTree.JSXAttribute,
  placeholder = '',
): Leaf[] {
  const leaves: Leaf[] = [];
  const visit = (node: TSESTree.Node | null): void => {
    if (!node) return;
    switch (node.type) {
      case 'JSXExpressionContainer':
        if (node.expression.type !== 'JSXEmptyExpression')
          visit(node.expression);
        return;
      case 'Literal':
        if (typeof node.value === 'string' || typeof node.value === 'number')
          leaves.push({ node, value: node.value });
        return;
      case 'TemplateLiteral':
        leaves.push({ node, value: literalText(node, placeholder) ?? '' });
        return;
      case 'UnaryExpression':
        if (
          node.operator === '-' &&
          node.argument.type === 'Literal' &&
          typeof node.argument.value === 'number'
        ) {
          leaves.push({ node, value: -node.argument.value });
        }
        return;
      case 'ConditionalExpression':
        visit(node.consequent);
        visit(node.alternate);
        return;
      case 'LogicalExpression':
        visit(node.left);
        visit(node.right);
        return;
      case 'TSAsExpression':
      case 'TSSatisfiesExpression':
        visit(node.expression);
        return;
      case 'ObjectExpression':
        for (const prop of node.properties)
          if (prop.type === 'Property') visit(prop.value);
        return;
      case 'ArrayExpression':
        for (const el of node.elements)
          if (el && el.type !== 'SpreadElement') visit(el);
        return;
      default:
        return;
    }
  };
  visit(attr.value);
  return leaves;
}

/** A number written in a property value, including `-12`. */
export function numericValue(node: TSESTree.Node): number | undefined {
  if (node.type === 'Literal' && typeof node.value === 'number')
    return node.value;
  if (
    node.type === 'UnaryExpression' &&
    node.operator === '-' &&
    node.argument.type === 'Literal' &&
    typeof node.argument.value === 'number'
  ) {
    return -node.argument.value;
  }
  return undefined;
}
