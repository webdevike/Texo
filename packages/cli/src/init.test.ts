import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseTokens } from '@texo/tokens';
import { describe, expect, it } from 'vitest';

import { initApp } from './init';
import { DEFAULT_PLATFORM_SPEC, initPlatformApp } from './init-platform';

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
    expect(() => initPlatformApp(dir)).toThrow('not empty');
  });
});

describe('texo init --platform', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'texo-init-')), 'Field Ops');
  initPlatformApp(dir, {
    ui: 'file:../ui.tgz',
    platform: 'file:../platform.tgz',
  });
  const read = (path: string) => readFileSync(join(dir, path), 'utf8');

  it('installs both packages and runs the platform through the texo bin', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.name).toBe('field-ops');
    expect(pkg.dependencies['@texo/ui']).toBe('file:../ui.tgz');
    expect(pkg.dependencies['@texo/platform']).toBe('file:../platform.tgz');
    expect(pkg.overrides['@texo/ui']).toBe('$@texo/ui');
    expect(pkg.scripts).toMatchObject({
      gen: 'texo gen',
      dev: 'texo dev',
      load: 'texo load --stage local',
    });
    expect(DEFAULT_PLATFORM_SPEC).toMatch(/#platform-v\d+\.\d+\.\d+$/);
  });

  it('is local only and keeps data out of git', () => {
    const app = read('texo.app.ts');
    expect(app).toContain("name: 'field-ops'");
    expect(app).not.toMatch(/^\s*(workersSubdomain|secrets):/m);
    expect(read('.gitignore').split('\n')).toEqual(
      expect.arrayContaining(['node_modules', '.texo', 'data', 'builds']),
    );
    expect(read('load.ts')).toMatch(
      /export default \(async \(db, \{ dataDir \}\)/,
    );
    expect(JSON.parse(read('data/projects.json')).length).toBeGreaterThan(0);
  });

  it('writes a base layer the platform guard accepts', () => {
    const allowed = [
      '@texo/ui',
      '@texo/ai-elements',
      '@tabler/icons-react',
      '@app/api',
    ];
    expect(parseTokens(JSON.parse(read('base/theme.json'))).ok).toBe(true);
    const pages: { path: string; file: string }[] = JSON.parse(
      read('base/pages.json'),
    );
    for (const { path, file } of [...pages, { path: '', file: 'Assistant' }]) {
      const source = read(`base/${file}.tsx`);
      expect(source).toMatch(new RegExp(`export default function ${file}\\(`));
      for (const [, spec] of source.matchAll(/\bfrom\s*'([^']*)'/g))
        expect(allowed).toContain(spec);
      // A page on a route with parameters reads only the viewer's rows.
      if (path.includes(':'))
        for (const call of source.matchAll(/use(?:Rows|Sum)\([^)]*\)/g))
          expect(call[0]).toContain('mine: true');
    }
    expect(read('base/CONTEXT.md')).toContain('{mine: true}');
  });
});
