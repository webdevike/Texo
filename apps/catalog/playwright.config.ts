import { defineConfig } from '@playwright/test';

/** `CATALOG_PORT=4410` runs against a catalog on another port (a second checkout). */
const port = Number(process.env.CATALOG_PORT ?? 4400);

/** Visual regression of the catalog: every category in every preset (`pnpm --filter @texo/catalog test:visual`). */
export default defineConfig({
  testDir: 'tests',
  snapshotPathTemplate: '{testDir}/__snapshots__/{arg}{ext}',
  fullyParallel: true,
  timeout: 120_000,
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.002,
      animations: 'disabled',
      caret: 'hide',
    },
  },
  use: {
    baseURL: `http://localhost:${port}`,
    viewport: { width: 1280, height: 900 },
    colorScheme: 'light',
  },
  webServer: {
    command: `pnpm exec vite --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
