import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { checkPage, snapshotName } from '@texo/quality';
import { TEXO_PRESETS } from '@texo/tokens';

const manifest = JSON.parse(
  readFileSync(
    new URL('../../../packages/manifest/manifest.json', import.meta.url),
    'utf8',
  ),
) as {
  components: Record<string, string[]>;
};
const categories = Object.keys(manifest.components);

// Every category page in every preset: zero quality-gate errors, no example that failed to render,
// and a screenshot that must not drift.
for (const preset of TEXO_PRESETS) {
  for (const category of categories) {
    test(`${category} in ${preset}`, async ({ page }) => {
      await page.goto(
        `/?preset=${preset}&view=all&category=${encodeURIComponent(category)}`,
        { waitUntil: 'networkidle' },
      );
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('[data-example]').first()).toBeVisible();
      await expect(page.locator('[data-example-error]')).toHaveCount(0);
      // Measure the settled page: wait out finite transitions (the dark scheme fades colors in on load).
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
      const errors = report.issues.filter((i) => i.severity === 'error');
      expect(
        errors,
        errors.map((e) => `${e.check} ${e.selector}: ${e.detail}`).join('\n'),
      ).toEqual([]);

      await expect(page).toHaveScreenshot(snapshotName(category, preset), {
        fullPage: true,
      });
    });
  }
}
