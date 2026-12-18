import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { initApp } from './init';

describe('texo init', () => {
  it('writes an app wired to the theme file, the guardrails and the manifest', () => {
    const dir = join(mkdtempSync(join(tmpdir(), 'texo-init-')), 'Sales App');
    const files = initApp(dir, { ui: 'file:../ui.tgz' });
    expect(files).toEqual(
      expect.arrayContaining([
        'package.json',
        'src/main.tsx',
        'src/theme.json',
        '.oxlintrc.json',
        'AGENTS.md',
      ]),
    );
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    expect(pkg.name).toBe('sales-app');
    expect(pkg.dependencies['@texo/ui']).toBe('file:../ui.tgz');
    expect(
      JSON.parse(readFileSync(join(dir, 'src/theme.json'), 'utf8')),
    ).toEqual({ preset: 'crisp' });
    expect(readFileSync(join(dir, 'AGENTS.md'), 'utf8')).toContain(
      '@texo/ui/manifest.json',
    );
  });

  it('refuses to overwrite a non-empty directory', () => {
    const dir = mkdtempSync(join(tmpdir(), 'texo-init-'));
    writeFileSync(join(dir, 'keep.txt'), 'mine');
    expect(() => initApp(dir)).toThrow('not empty');
  });
});
