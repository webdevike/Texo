import type { TSESTree } from '@typescript-eslint/utils';
import { createRule } from '../util.ts';

/** What every Texo app page may import, besides relative files and the app's API client. */
export const TEXO_ALLOWED_IMPORTS = [
  '@texo/ui',
  '@texo/ai-elements',
  '@texo/markdown',
  '@tabler/icons-react',
  '@mantine/core',
  '@mantine/hooks',
  '@mantine/charts',
  '@mantine/dates',
  '@mantine/notifications',
  '@mantine/modals',
  '@mantine/spotlight',
  '@mantine/dropzone',
  '@mantine/carousel',
  '@mantine/form',
  'react',
] as const;

type Options = [{ api?: string[]; allowRelative?: boolean; extra?: string[] }];
type MessageIds = 'notAllowed' | 'dynamicImport' | 'require';

export const allowedImports = createRule<Options, MessageIds>({
  name: 'allowed-imports',
  meta: {
    type: 'problem',
    docs: {
      description:
        'Only import Texo UI, Mantine, Tabler icons, React and the app API client.',
    },
    schema: [
      {
        type: 'object',
        properties: {
          api: { type: 'array', items: { type: 'string' } },
          allowRelative: { type: 'boolean' },
          extra: { type: 'array', items: { type: 'string' } },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      notAllowed:
        "'{{specifier}}' is not allowed here. Import only from: {{allowed}}.",
      dynamicImport:
        'Dynamic import() is not allowed. Use a static import from: {{allowed}}.',
      require:
        'require() is not allowed. Use a static import from: {{allowed}}.',
    },
  },
  defaultOptions: [{ api: [], allowRelative: true, extra: [] }],
  create(context, [options]) {
    const allowRelative = options.allowRelative ?? true;
    const allowed = new Set<string>([
      ...TEXO_ALLOWED_IMPORTS,
      ...(options.api ?? []),
      ...(options.extra ?? []),
    ]);
    const allowedText = [
      ...allowed,
      ...(allowRelative ? ['relative files (./, ../)'] : []),
    ].join(', ');

    const check = (source: TSESTree.StringLiteral) => {
      const specifier = source.value;
      const relative =
        specifier === '.' ||
        specifier === '..' ||
        specifier.startsWith('./') ||
        specifier.startsWith('../');
      if (allowed.has(specifier) || (allowRelative && relative)) return;
      context.report({
        node: source,
        messageId: 'notAllowed',
        data: { specifier, allowed: allowedText },
      });
    };

    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => {
        if (node.source) check(node.source);
      },
      ExportAllDeclaration: (node) => check(node.source),
      TSImportEqualsDeclaration: (node) => {
        if (node.moduleReference.type === 'TSExternalModuleReference') {
          context.report({
            node,
            messageId: 'require',
            data: { allowed: allowedText },
          });
        }
      },
      ImportExpression: (node) =>
        context.report({
          node,
          messageId: 'dynamicImport',
          data: { allowed: allowedText },
        }),
      CallExpression: (node) => {
        if (
          node.callee.type === 'Identifier' &&
          node.callee.name === 'require'
        ) {
          context.report({
            node,
            messageId: 'require',
            data: { allowed: allowedText },
          });
        }
      },
    };
  },
});
