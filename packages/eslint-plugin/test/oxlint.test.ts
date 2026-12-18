/**
 * Proof that the guardrails run under Oxlint (`jsPlugins`) the way apps lint: the oxlint CLI with an
 * `.oxlintrc.json` built by `recommended()`. Each rule fails its bad fixture and passes its good one.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import texo, { recommended, type RecommendedOptions } from '../src/index.ts';

const oxlintBin = join(
  dirname(createRequire(import.meta.url).resolve('oxlint/package.json')),
  'bin/oxlint',
);
const specifier = fileURLToPath(new URL('../src/index.ts', import.meta.url));
const dirs: string[] = [];
afterAll(() =>
  dirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })),
);

/** Lints `files` in a fresh app directory; returns `file: rule` for every diagnostic. */
function lint(
  files: Record<string, string>,
  options: Omit<RecommendedOptions, 'specifier'> = { api: ['@app/api'] },
): string[] {
  const dir = mkdtempSync(join(tmpdir(), 'texo-oxlint-'));
  dirs.push(dir);
  writeFileSync(
    join(dir, '.oxlintrc.json'),
    JSON.stringify({
      categories: { correctness: 'off' },
      ...recommended({ ...options, specifier }),
    }),
  );
  for (const [path, code] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), code);
  }
  let out: string;
  try {
    out = execFileSync(oxlintBin, ['--format', 'json'], {
      cwd: dir,
      encoding: 'utf8',
    });
  } catch (error) {
    out = (error as { stdout: string }).stdout;
  }
  const report = JSON.parse(out) as {
    diagnostics: { filename: string; code?: string; message: string }[];
  };
  return report.diagnostics
    .map((d) => `${d.filename}: ${d.code ?? d.message}`)
    .sort();
}

const page = (imports: string, body: string) =>
  `${imports}\nexport default function Page() {\n${body}\n}\n`;
const ui = "import { BaseBox, BaseStack, BaseText } from '@texo/ui';";

const fixtures: Record<string, { bad: string; good: string }> = {
  'allowed-imports': {
    bad: page(
      `${ui}\nimport { orderBy } from 'lodash';`,
      '  return <BaseText>{orderBy([1], [])}</BaseText>;',
    ),
    good: page(
      `${ui}\nimport { useShipments } from '@app/api';`,
      '  return <BaseText>{useShipments().length}</BaseText>;',
    ),
  },
  'no-raw-colors': {
    bad: page(
      ui,
      "  return <BaseText style={{ color: '#ff0000' }}>Late</BaseText>;",
    ),
    good: page(ui, '  return <BaseText c="red">Late</BaseText>;'),
  },
  'no-raw-px': {
    bad: page(
      ui,
      '  return <BaseStack p="12px"><BaseText>Hi</BaseText></BaseStack>;',
    ),
    good: page(
      ui,
      '  return <BaseStack p="md"><BaseText>Hi</BaseText></BaseStack>;',
    ),
  },
  'no-raw-html': {
    bad: page(
      ui,
      "  return <BaseBox dangerouslySetInnerHTML={{ __html: '<b>Hi</b>' }} />;",
    ),
    good: page(
      ui,
      '  return <BaseBox><BaseText fw={700}>Hi</BaseText></BaseBox>;',
    ),
  },
  'no-foreign-network': {
    bad: page(
      ui,
      "  fetch('https://example.com/pixel');\n  return <BaseText>Hi</BaseText>;",
    ),
    good: page(ui, '  return <BaseText>Hi</BaseText>;'),
  },
};

describe('guardrails under oxlint', () => {
  it('covers every rule the plugin ships', () => {
    expect(Object.keys(fixtures).sort()).toEqual(
      Object.keys(texo.rules).sort(),
    );
  });

  for (const [rule, { bad, good }] of Object.entries(fixtures)) {
    it(`texo/${rule}: the bad fixture fails, the good one passes`, () => {
      expect(lint({ 'bad.tsx': bad, 'good.tsx': good })).toEqual([
        `bad.tsx: texo(${rule})`,
      ]);
    });
  }
});

describe('recommended()', () => {
  const raw =
    "export const brand = { style: { color: '#7c3aed', padding: '12px' } };\n";

  it('leaves raw values alone in theme files', () => {
    expect(lint({ 'app/theme.ts': raw, 'app/page.ts': raw })).toEqual([
      'app/page.ts: texo(no-raw-colors)',
      'app/page.ts: texo(no-raw-px)',
    ]);
  });

  it('covers only `files` minus `ignores`, as `texo init` scopes it', () => {
    const leaky = page(ui, "  fetch('https://example.com');\n  return null;");
    const result = lint(
      {
        'src/main.tsx': leaky,
        'src/pages/Home.tsx': leaky,
        'vite.config.ts': "import { defineConfig } from 'vite';\n",
      },
      { api: [], files: ['src/**/*.{ts,tsx}'], ignores: ['src/main.tsx'] },
    );
    expect(result).toEqual(['src/pages/Home.tsx: texo(no-foreign-network)']);
  });

  it('allows the API client only when named', () => {
    const code =
      "import { useShipments } from '@app/api';\nexport const x = useShipments;\n";
    expect(lint({ 'page.ts': code })).toEqual([]);
    expect(lint({ 'page.ts': code }, { api: [] })).toEqual([
      'page.ts: texo(allowed-imports)',
    ]);
  });
});
