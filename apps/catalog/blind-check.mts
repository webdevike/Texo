/**
 * Judges a page an agent wrote for the blind agent test (proof/blind-test/<attempt>/Page.tsx):
 * guardrails (lintSource), the theme file (parseTokens, as `texo theme` in an app), typecheck + vite
 * build, then the quality gate and a screenshot of the
 * rendered page (needs the catalog dev server on :4400). Writes result.json and page.png next to it.
 *
 *   bun blind-check.mts attempt-1   (bun resolves the workspace packages' extensionless TS imports; node does not)
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { lintSource } from '@texo/eslint-plugin';
import { checkPage } from '@texo/quality';
import { parseTokens } from '@texo/tokens';

const attempt = process.argv[2] ?? 'attempt-1';
const dir = join(import.meta.dirname, 'proof/blind-test', attempt);

function run(cmd: string, args: string[]): { ok: boolean; output: string } {
  try {
    return {
      ok: true,
      output: execFileSync(cmd, args, {
        cwd: import.meta.dirname,
        stdio: 'pipe',
      }).toString(),
    };
  } catch (error) {
    const e = error as { stdout?: Buffer; stderr?: Buffer };
    return { ok: false, output: `${e.stdout ?? ''}${e.stderr ?? ''}` };
  }
}

const lint = await lintSource(
  readFileSync(join(dir, 'Page.tsx'), 'utf8'),
  'Page.tsx',
  { api: [] },
);
const theme = parseTokens(
  JSON.parse(readFileSync(join(dir, 'theme.json'), 'utf8')),
);
const typecheck = run('pnpm', ['exec', 'tsc', '-p', 'tsconfig.json']);
const build = run('pnpm', [
  'exec',
  'vite',
  'build',
  '--outDir',
  join('/tmp', `texo-blind-build-${attempt}`),
  '--emptyOutDir',
]);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const pageErrors: string[] = [];
page.on('pageerror', (e) => pageErrors.push(String(e)));
await page.goto(`http://localhost:4400/agent-page.html?attempt=${attempt}`, {
  waitUntil: 'networkidle',
});
await page.evaluate(() => document.fonts.ready);
await page.waitForFunction(() =>
  document
    .getAnimations()
    .every(
      (a) =>
        a.playState !== 'running' ||
        a.effect?.getTiming().iterations === Infinity,
    ),
);
const report = await checkPage(page);
await page.screenshot({ path: join(dir, 'page.png'), fullPage: true });
await browser.close();

const errors = report.issues.filter((i) => i.severity === 'error');
const result = {
  attempt,
  guardrails: {
    ok: lint.ok,
    messages: lint.messages.map(
      (m) => `${m.line}:${m.column} ${m.ruleId} ${m.message}`,
    ),
  },
  theme: { ok: theme.ok, errors: theme.ok ? [] : theme.errors },
  typecheck: {
    ok: typecheck.ok,
    output: typecheck.ok ? '' : typecheck.output.slice(0, 4000),
  },
  build: { ok: build.ok, output: build.ok ? '' : build.output.slice(0, 4000) },
  quality: {
    ok: errors.length === 0 && pageErrors.length === 0,
    errors: errors.map((i) => `${i.check} ${i.selector}: ${i.detail}`),
    warnings: report.issues.length - errors.length,
    pageErrors,
  },
};
writeFileSync(join(dir, 'result.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
process.exitCode =
  lint.ok && theme.ok && typecheck.ok && build.ok && result.quality.ok ? 0 : 1;
