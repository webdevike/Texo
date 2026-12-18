import tsParser from '@typescript-eslint/parser';
import { Linter, type ESLint } from 'eslint';
import { allowedImports, TEXO_ALLOWED_IMPORTS } from './rules/allowed-imports.ts';
import { noForeignNetwork } from './rules/no-foreign-network.ts';
import { noRawColors } from './rules/no-raw-colors.ts';
import { noRawHtml } from './rules/no-raw-html.ts';
import { noRawPx } from './rules/no-raw-px.ts';

export { TEXO_ALLOWED_IMPORTS };

export const rules = {
  'allowed-imports': allowedImports,
  'no-raw-colors': noRawColors,
  'no-raw-px': noRawPx,
  'no-raw-html': noRawHtml,
  'no-foreign-network': noForeignNetwork,
};

export interface TexoLintOptions {
  /** Module specifiers of the app's API client, e.g. `['@fuel/api']`. */
  api: string[];
}

const plugin = {
  meta: { name: '@texo/eslint-plugin', version: '0.3.0' },
  // typescript-eslint rule modules are ESLint rules with stricter types.
  rules: rules as unknown as ESLint.Plugin['rules'],
  configs: {} as { recommended: Linter.Config[] },
  recommended,
};

const languageOptions: Linter.Config['languageOptions'] = {
  parser: tsParser,
  parserOptions: { ecmaFeatures: { jsx: true } },
};

function ruleSettings(options: TexoLintOptions): Linter.RulesRecord {
  return {
    'texo/allowed-imports': ['error', { api: options.api }],
    'texo/no-raw-colors': 'error',
    'texo/no-raw-px': 'error',
    'texo/no-raw-html': 'error',
    'texo/no-foreign-network': 'error',
  };
}

/**
 * Flat config for app pages. Theme and token files define the raw values the
 * other files must not use, so the color and pixel rules are off there.
 */
export function recommended(
  options: TexoLintOptions & {
    /** What the guardrails cover (default every .ts/.tsx file), e.g. `['src/**\/*.{ts,tsx}']`. */
    files?: string[];
    /** Files inside `files` they skip, e.g. the app's bootstrap `src/main.tsx`. */
    ignores?: string[];
  } = { api: [] },
): Linter.Config[] {
  const { files = ['**/*.{ts,tsx}'], ignores, ...lint } = options;
  return [
    {
      name: 'texo/recommended',
      files,
      ...(ignores ? { ignores } : {}),
      plugins: { texo: plugin },
      languageOptions,
      rules: ruleSettings(lint),
    },
    {
      name: 'texo/theme-files',
      files: ['**/theme.{ts,tsx}', '**/*.theme.{ts,tsx}', '**/theme/**/*.{ts,tsx}', '**/tokens/**/*.{ts,tsx}'],
      rules: { 'texo/no-raw-colors': 'off', 'texo/no-raw-px': 'off' },
    },
  ];
}

plugin.configs.recommended = recommended();

export default plugin;

export interface LintMessage {
  /** `texo/<rule>`, or null for a parse error. */
  ruleId: string | null;
  line: number;
  column: number;
  message: string;
}

/**
 * Lints one generated source file with every Texo rule, for build pipelines.
 * `ok` is false when there is any error, including a syntax error.
 */
export async function lintSource(
  source: string,
  filename: string,
  options: TexoLintOptions,
): Promise<{ ok: boolean; messages: LintMessage[] }> {
  const linter = new Linter({ configType: 'flat' });
  const config: Linter.Config = {
    files: ['**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}'],
    plugins: { texo: plugin },
    languageOptions,
    rules: ruleSettings(options),
  };
  const messages = linter.verify(source, config, filename).map((m) => ({
    ruleId: m.ruleId,
    line: m.line,
    column: m.column,
    message: m.message,
  }));
  return { ok: messages.length === 0, messages };
}
