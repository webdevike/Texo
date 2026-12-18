import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import type { OxlintConfig } from 'oxlint';
import {
  allowedImports,
  TEXO_ALLOWED_IMPORTS,
} from './rules/allowed-imports.ts';
import { noForeignNetwork } from './rules/no-foreign-network.ts';
import { noRawColors } from './rules/no-raw-colors.ts';
import { noRawHtml } from './rules/no-raw-html.ts';
import { noRawPx } from './rules/no-raw-px.ts';

export { TEXO_ALLOWED_IMPORTS };

const execFileAsync = promisify(execFile);

export const rules = {
  'allowed-imports': allowedImports,
  'no-raw-colors': noRawColors,
  'no-raw-px': noRawPx,
  'no-raw-html': noRawHtml,
  'no-foreign-network': noForeignNetwork,
};

export interface TexoLintOptions {
  /** Module specifiers of the app's API client, e.g. `['@app/api']`. */
  api: string[];
}

export interface RecommendedOptions extends TexoLintOptions {
  /** What the guardrails cover (default every .ts/.tsx file), e.g. `['src/**\/*.{ts,tsx}']`. */
  files?: string[];
  /** Files inside `files` they skip, e.g. the app's bootstrap `src/main.tsx`. */
  ignores?: string[];
  /** How the config file imports this plugin (default `@texo/eslint-plugin`; apps use `@texo/ui/eslint`). */
  specifier?: string;
}

/**
 * The plugin Oxlint loads through `jsPlugins` (ESLint v9 plugin API). Its rules are `texo/<rule>`:
 * configs register it under the alias `texo`.
 */
const plugin = {
  meta: { name: '@texo/eslint-plugin', version: '0.5.0' },
  rules,
  configs: {} as { recommended: OxlintConfig },
  recommended,
};

function ruleSettings(options: TexoLintOptions) {
  return {
    'texo/allowed-imports': ['error', { api: options.api }],
    'texo/no-raw-colors': 'error',
    'texo/no-raw-px': 'error',
    'texo/no-raw-html': 'error',
    'texo/no-foreign-network': 'error',
  } satisfies OxlintConfig['rules'];
}

/**
 * Oxlint config for app pages (`.oxlintrc.json` content). Theme and token files define the raw
 * values the other files must not use, so the color and pixel rules are off there.
 */
export function recommended(
  options: RecommendedOptions = { api: [] },
): OxlintConfig {
  const {
    files = ['**/*.{ts,tsx}'],
    ignores,
    specifier = '@texo/eslint-plugin',
    ...lint
  } = options;
  return {
    jsPlugins: [{ name: 'texo', specifier }],
    overrides: [
      {
        files,
        ...(ignores ? { excludeFiles: ignores } : {}),
        rules: ruleSettings(lint),
      },
      {
        files: [
          '**/theme.{ts,tsx}',
          '**/*.theme.{ts,tsx}',
          '**/theme/**/*.{ts,tsx}',
          '**/tokens/**/*.{ts,tsx}',
        ],
        rules: { 'texo/no-raw-colors': 'off', 'texo/no-raw-px': 'off' },
      },
    ],
  };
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

interface OxlintJson {
  diagnostics: {
    filename: string;
    message: string;
    code?: string;
    labels?: { span: { line: number; column: number } }[];
  }[];
}

export interface LintResult {
  ok: boolean;
  messages: LintMessage[];
}

/**
 * Lints one generated source file with every Texo rule (and nothing else) under Oxlint, for build
 * pipelines. `ok` is false when there is any error, including a syntax error. Needs `oxlint`
 * installed next to this package.
 */
export async function lintSource(
  source: string,
  filename: string,
  options: TexoLintOptions,
): Promise<LintResult> {
  const [result] = await lintSources([{ source, filename }], options);
  return result!;
}

/** `lintSource` for many files in one oxlint run (one process instead of one per file). */
export async function lintSources(
  files: { source: string; filename: string }[],
  options: TexoLintOptions,
): Promise<LintResult[]> {
  const dir = await mkdtemp(join(tmpdir(), 'texo-lint-'));
  try {
    const config: OxlintConfig = {
      plugins: [],
      categories: { correctness: 'off' },
      jsPlugins: [{ name: 'texo', specifier: fileURLToPath(import.meta.url) }],
      rules: ruleSettings(options),
    };
    await writeFile(join(dir, '.oxlintrc.json'), JSON.stringify(config));
    // One directory per file keeps each file's own name (its extension decides JSX) without clashes.
    const paths = files.map((f, i) => `${i}/${basename(f.filename)}`);
    await Promise.all(
      files.map(async (f, i) => {
        await mkdir(join(dir, String(i)));
        await writeFile(join(dir, paths[i]!), f.source);
      }),
    );
    const report = JSON.parse(
      await oxlint(['--format', 'json', ...paths], dir),
    ) as OxlintJson;
    const results = files.map((): LintResult => ({ ok: true, messages: [] }));
    for (const d of report.diagnostics) {
      const result = results[paths.indexOf(d.filename)]!;
      result.ok = false;
      result.messages.push({
        // Plugin rules come back as `texo(no-raw-colors)`; parse errors have no code.
        ruleId: d.code ? d.code.replace(/^(.+)\((.+)\)$/, '$1/$2') : null,
        line: d.labels?.[0]?.span.line ?? 1,
        column: d.labels?.[0]?.span.column ?? 1,
        message: d.message,
      });
    }
    return results;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** Runs the oxlint CLI; exit code 1 (lint errors) still yields its report on stdout. */
async function oxlint(args: string[], cwd: string): Promise<string> {
  const bin = join(
    dirname(createRequire(import.meta.url).resolve('oxlint/package.json')),
    'bin/oxlint',
  );
  try {
    return (
      await execFileAsync(bin, args, { cwd, maxBuffer: 16 * 1024 * 1024 })
    ).stdout;
  } catch (error) {
    const e = error as {
      code?: number;
      stdout?: string;
      stderr?: string;
      message: string;
    };
    if (e.code === 1 && e.stdout) return e.stdout;
    throw new Error(`oxlint failed (${e.code}): ${e.stderr || e.message}`);
  }
}
