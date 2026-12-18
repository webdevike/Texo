import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/dist',
      '**/node_modules',
      '**/coverage',
      '**/.alchemy',
      '**/.wrangler',
      '**/builds',
      '**/proof',
      '**/*.gen.ts',
      '**/*.timestamp*',
      'apps/workspace/project',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true }],
    },
  },
  {
    // Each docs example is rendered as a component (`<Example />`) keyed by its title, so hooks are valid there.
    files: ['packages/manifest/docs/**/*.tsx'],
    rules: { 'react-hooks/rules-of-hooks': 'off' },
  },
  {
    // The design system and the workspace consume Mantine only through @texo/ui's Base* adapters.
    files: ['packages/ui/src/**/*.{ts,tsx}', 'apps/workspace/**/*.{ts,tsx}'],
    ignores: ['packages/ui/src/mantine.ts', 'packages/ui/src/mantine-*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@mantine/*'], message: 'Import Base* components and hooks from @texo/ui instead.' }] },
      ],
    },
  },
);
