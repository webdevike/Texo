import { defineConfig } from '@playwright/test';

/** Visual regression of the catalog: every category in every preset (`pnpm --filter @texo/catalog test:visual`). */
export default defineConfig({
  testDir: 'tests',
  snapshotPathTemplate: '{testDir}/__snapshots__/{arg}{ext}',
  fullyParallel: true,
  timeout: 120_000,
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled', caret: 'hide' } },
  use: { baseURL: 'http://localhost:4400', viewport: { width: 1280, height: 900 }, colorScheme: 'light' },
  webServer: { command: 'pnpm exec vite', url: 'http://localhost:4400', reuseExistingServer: true, timeout: 60_000 },
});
