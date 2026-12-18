import type { TSESTree } from '@typescript-eslint/utils';
import { createRule, has, table } from '../util.ts';

/** Tags that run code, load foreign content or restyle the whole document. */
const FORBIDDEN_TAGS = table([
  'script',
  'iframe',
  'object',
  'embed',
  'link',
  'meta',
  'base',
  'style',
]);
const HTML_SINKS = table(['innerHTML', 'outerHTML', 'insertAdjacentHTML']);
const ELEMENT_FACTORIES = table([
  'createElement',
  'jsx',
  'jsxs',
  'jsxDEV',
  '_jsx',
  '_jsxs',
]);

type MessageIds =
  | 'dangerousHtml'
  | 'forbiddenTag'
  | 'htmlSink'
  | 'documentWrite';

export const noRawHtml = createRule<[], MessageIds>({
  name: 'no-raw-html',
  meta: {
    type: 'problem',
    docs: {
      description:
        'Refuse raw HTML injection and script, iframe, embed, link, meta, base and style elements.',
    },
    schema: [],
    messages: {
      dangerousHtml:
        'dangerouslySetInnerHTML is not allowed. Render text and Texo components instead.',
      forbiddenTag:
        '<{{tag}}> is not allowed in an app page. Use Texo components; data comes from the API client.',
      htmlSink:
        '{{name}} is not allowed. Render text and Texo components instead.',
      documentWrite:
        'document.{{name}}() is not allowed. Render with React and Texo components.',
    },
  },
  defaultOptions: [],
  create(context) {
    const propName = (node: TSESTree.MemberExpression) =>
      node.property.type === 'Identifier' && !node.computed
        ? node.property.name
        : node.property.type === 'Literal' &&
            typeof node.property.value === 'string'
          ? node.property.value
          : undefined;

    return {
      JSXAttribute(node) {
        if (
          node.name.type === 'JSXIdentifier' &&
          node.name.name === 'dangerouslySetInnerHTML'
        ) {
          context.report({ node, messageId: 'dangerousHtml' });
        }
      },
      Property(node) {
        // createElement('div', { dangerouslySetInnerHTML }) and spread props objects.
        const key = node.key;
        if (
          !node.computed &&
          key.type === 'Identifier' &&
          key.name === 'dangerouslySetInnerHTML'
        ) {
          context.report({ node, messageId: 'dangerousHtml' });
        }
      },
      JSXOpeningElement(node) {
        if (
          node.name.type === 'JSXIdentifier' &&
          has(FORBIDDEN_TAGS, node.name.name)
        ) {
          context.report({
            node,
            messageId: 'forbiddenTag',
            data: { tag: node.name.name },
          });
        }
      },
      CallExpression(node) {
        const callee = node.callee;
        const name =
          callee.type === 'Identifier'
            ? callee.name
            : callee.type === 'MemberExpression'
              ? propName(callee)
              : undefined;
        if (!has(ELEMENT_FACTORIES, name)) return;
        const tag = node.arguments[0];
        if (
          tag?.type === 'Literal' &&
          typeof tag.value === 'string' &&
          has(FORBIDDEN_TAGS, tag.value.toLowerCase())
        ) {
          context.report({
            node,
            messageId: 'forbiddenTag',
            data: { tag: tag.value },
          });
        }
      },
      MemberExpression(node) {
        const name = propName(node);
        if (has(HTML_SINKS, name)) {
          context.report({
            node,
            messageId: 'htmlSink',
            data: { name: String(name) },
          });
        } else if (
          (name === 'write' || name === 'writeln') &&
          node.object.type === 'Identifier' &&
          node.object.name === 'document'
        ) {
          context.report({ node, messageId: 'documentWrite', data: { name } });
        }
      },
    };
  },
});
