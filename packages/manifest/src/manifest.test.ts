import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { lintSources } from '@texo/eslint-plugin';
import { beforeAll, describe, expect, it } from 'vitest';

interface Detail {
  name: string;
  summary: string;
  props?: Record<string, string>;
  examples: { title: string; code: string[] }[];
  related?: Detail[];
}
let index: { components: Record<string, string[]> };
let details: Detail[];
const dir = new URL('..', import.meta.url);

beforeAll(() => {
  // Regenerate from source; --check fails when a component export has no docs.
  execFileSync(
    'bun',
    ['src/generate.ts', ...(process.env.TEXO_DOCS_PARTIAL ? [] : ['--check'])],
    { cwd: dir.pathname, stdio: 'pipe' },
  );
  index = JSON.parse(readFileSync(new URL('manifest.json', dir), 'utf8'));
  details = readdirSync(new URL('components', dir))
    .filter((f) => f !== 'hooks.json')
    .flatMap((f) => {
      const detail: Detail = JSON.parse(
        readFileSync(new URL(`components/${f}`, dir), 'utf8'),
      );
      return [detail, ...(detail.related ?? [])];
    });
}, 120_000);

describe('manifest', () => {
  it('lists every component in the index and has a detail file for each one', () => {
    const listed = Object.values(index.components)
      .flat()
      .map((line) => line.split(':')[0]);
    expect(listed.sort()).toEqual(details.map((d) => d.name).sort());
    for (const d of details) {
      expect(d.summary, d.name).toBeTruthy();
      expect(d.examples.length, d.name).toBeGreaterThan(0);
    }
  });

  it('keeps the index an agent always reads near 10k tokens', () => {
    // 30 KB is ~7.5k tokens: room for @texo/ui plus the AI packages (@texo/ai-elements, @texo/markdown).
    expect(readFileSync(new URL('manifest.json', dir)).byteLength).toBeLessThan(
      30_000,
    );
  });

  it('every example passes the Texo guardrails, so agents copy compliant code', async () => {
    const examples = details.flatMap((d) =>
      d.examples.map((example) => ({ name: d.name, example })),
    );
    const results = await lintSources(
      examples.map(({ name, example }) => ({
        source: example.code.join('\n'),
        filename: `${name}.tsx`,
      })),
      { api: [] },
    );
    const failures = examples.flatMap(({ name, example }, i) =>
      results[i]!.ok
        ? []
        : [
            `${name} / ${example.title}: ${results[i]!.messages.map((m) => `${m.ruleId} ${m.message}`).join('; ')}`,
          ],
    );
    expect(failures).toEqual([]);
  }, 120_000);
});
