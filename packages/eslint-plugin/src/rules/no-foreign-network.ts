import type { TSESTree } from '@typescript-eslint/utils';
import { createRule, has, table } from '../util.ts';

/** Constructors that open a connection to any origin. */
const NETWORK_CLASSES = table(['XMLHttpRequest', 'WebSocket', 'EventSource']);
/** `window.fetch`, `globalThis.WebSocket`, `self.open`: the same globals reached through the global object. */
const GLOBAL_OBJECTS = table(['window', 'globalThis', 'self']);

type Options = [{ allowSameOriginFetch?: boolean }];
type MessageIds =
  | 'fetch'
  | 'networkClass'
  | 'sendBeacon'
  | 'windowOpen'
  | 'dynamicImport';

/** `fetch`, `XMLHttpRequest`... or the same through `window.`/`globalThis.`/`self.`. */
function globalName(node: TSESTree.Node): string | undefined {
  if (node.type === 'Identifier') return node.name;
  if (
    node.type === 'MemberExpression' &&
    !node.computed &&
    node.object.type === 'Identifier' &&
    has(GLOBAL_OBJECTS, node.object.name) &&
    node.property.type === 'Identifier'
  ) {
    return node.property.name;
  }
  return undefined;
}

/** A path on the page's own origin: `/api/x` or `` `/api/${id}` ``, never `//host`. */
function isSameOriginPath(node: TSESTree.Node | undefined): boolean {
  const text =
    node?.type === 'Literal' && typeof node.value === 'string'
      ? node.value
      : node?.type === 'TemplateLiteral'
        ? (node.quasis[0]?.value.cooked ?? '')
        : undefined;
  return (
    text !== undefined &&
    text.startsWith('/') &&
    !text.startsWith('//') &&
    !text.startsWith('/\\')
  );
}

export const noForeignNetwork = createRule<Options, MessageIds>({
  name: 'no-foreign-network',
  meta: {
    type: 'problem',
    docs: {
      description:
        'Data goes through the app API client: no fetch, XHR, sockets, beacons, popups or dynamic import().',
    },
    schema: [
      {
        type: 'object',
        properties: { allowSameOriginFetch: { type: 'boolean' } },
        additionalProperties: false,
      },
    ],
    messages: {
      fetch:
        'fetch() is not allowed. Load and save data through the app API client.',
      networkClass:
        '{{name}} is not allowed. Load and save data through the app API client.',
      sendBeacon:
        'navigator.sendBeacon() is not allowed. Send data through the app API client.',
      windowOpen:
        'window.open() is not allowed. Link with an Anchor or Button component instead.',
      dynamicImport:
        'Dynamic import() is not allowed: it loads code at runtime. Use a static import.',
    },
  },
  defaultOptions: [{ allowSameOriginFetch: false }],
  create(context, [options]) {
    return {
      ImportExpression: (node) =>
        context.report({ node, messageId: 'dynamicImport' }),
      NewExpression(node) {
        const name = globalName(node.callee);
        if (has(NETWORK_CLASSES, name))
          context.report({
            node,
            messageId: 'networkClass',
            data: { name: String(name) },
          });
      },
      CallExpression(node) {
        const callee = node.callee;
        const name = globalName(callee);
        if (name === 'fetch') {
          if (
            !(
              options.allowSameOriginFetch &&
              isSameOriginPath(node.arguments[0])
            )
          )
            context.report({ node, messageId: 'fetch' });
          return;
        }
        if (name === 'open' && callee.type === 'MemberExpression') {
          context.report({ node, messageId: 'windowOpen' });
          return;
        }
        if (
          callee.type === 'MemberExpression' &&
          callee.object.type === 'Identifier' &&
          callee.object.name === 'navigator' &&
          callee.property.type === 'Identifier' &&
          callee.property.name === 'sendBeacon'
        ) {
          context.report({ node, messageId: 'sendBeacon' });
        }
      },
    };
  },
});
