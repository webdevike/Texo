import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { lintSource } from '@texo/eslint-plugin';
import { beforeAll, describe, expect, it } from 'vitest';

interface Entry {
  name: string;
  summary: string;
  props?: Record<string, string>;
  examples: { title: string; code: string }[];
}
let manifest: { components: Entry[] };

beforeAll(() => {
  // Regenerate from source; --check fails when a component export has no docs.
  execFileSync('bun', ['src/generate.ts', ...(process.env.TEXO_DOCS_PARTIAL ? [] : ['--check'])], { cwd: new URL('..', import.meta.url).pathname, stdio: 'pipe' });
  manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
}, 120_000);

describe('manifest.json', () => {
  it('documents every entry with a summary and at least one example', () => {
    for (const entry of manifest.components) {
      expect(entry.summary, entry.name).toBeTruthy();
      expect(entry.examples.length, entry.name).toBeGreaterThan(0);
    }
  });

  it('stays small enough for an agent to read (about 100k tokens)', () => {
    const bytes = readFileSync(new URL('../manifest.json', import.meta.url)).byteLength;
    expect(bytes).toBeLessThan(450_000);
  });

  it('every example passes the Texo guardrails, so agents copy compliant code', async () => {
    const failures: string[] = [];
    for (const entry of manifest.components) {
      for (const example of entry.examples) {
        const result = await lintSource(example.code, `${entry.name}.tsx`, { api: [] });
        if (!result.ok) failures.push(`${entry.name} / ${example.title}: ${result.messages.map((m) => `${m.ruleId} ${m.message}`).join('; ')}`);
      }
    }
    expect(failures).toEqual([]);
  }, 120_000);
});
