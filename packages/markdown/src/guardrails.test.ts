// @vitest-environment node
import { execFile } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';
import { afterAll, describe, expect, it } from 'vitest';

// The package draws only with theme tokens, like the app pages built on it: the Texo guardrails
// for colors and sizes (Oxlint + @texo/eslint-plugin) apply to its source; imports, HTML and
// dynamic imports are a library's own business.
const dir = import.meta.dirname;
const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter(
  (f) => /\.tsx?$/.test(f) && !/\.(test|spec)\.tsx?$/.test(f),
);
const require = createRequire(import.meta.url);
const configDir = mkdtempSync(join(tmpdir(), 'texo-guardrails-'));
afterAll(() => rmSync(configDir, { recursive: true, force: true }));

describe('guardrails', () => {
  it('every source file uses theme tokens only', async () => {
    const config = join(configDir, '.oxlintrc.json');
    writeFileSync(
      config,
      JSON.stringify({
        plugins: [],
        categories: { correctness: 'off' },
        jsPlugins: [
          { name: 'texo', specifier: require.resolve('@texo/eslint-plugin') },
        ],
        rules: { 'texo/no-raw-colors': 'error', 'texo/no-raw-px': 'error' },
      }),
    );
    const bin = join(
      dirname(require.resolve('oxlint/package.json')),
      'bin/oxlint',
    );
    const run = await promisify(execFile)(
      bin,
      ['-c', config, '--format', 'json', ...files],
      { cwd: dir },
    ).catch((error: { code?: number; stdout?: string }) => {
      if (error.code === 1 && error.stdout) return { stdout: error.stdout };
      throw error;
    });
    const report = JSON.parse(run.stdout) as {
      diagnostics: {
        filename: string;
        message: string;
        labels?: { span: { line: number } }[];
      }[];
    };
    expect(files.length).toBeGreaterThan(3);
    expect(
      report.diagnostics.map(
        (d) => `${d.filename}:${d.labels?.[0]?.span.line} ${d.message}`,
      ),
    ).toEqual([]);
  }, 60_000);
});
