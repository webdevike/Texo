// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import tsParser from '@typescript-eslint/parser';
import { rules } from '@texo/eslint-plugin';
import { Linter, type ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

// The package draws only with theme tokens, like the app pages built on it: the Texo guardrails
// for colors and sizes apply to its source (imports are a library's own business).
const dir = import.meta.dirname;
const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f) && !/\.(test|spec)\.tsx?$/.test(f));

describe('guardrails', () => {
  it.each(files)('%s uses theme tokens only', (file) => {
    const linter = new Linter({ configType: 'flat' });
    const messages = linter.verify(
      readFileSync(join(dir, file), 'utf8'),
      {
        files: ['**/*.{ts,tsx}'],
        plugins: { texo: { rules } as unknown as ESLint.Plugin },
        languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } },
        rules: { 'texo/no-raw-colors': 'error', 'texo/no-raw-px': 'error' },
      },
      file,
    );
    expect(messages.map((m) => `${m.line}:${m.column} ${m.message}`)).toEqual([]);
  });
});
