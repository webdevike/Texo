# @texo/quality

The quality gate: loads a rendered page in Chromium (Playwright), measures every visible element and reports overlap, clipped text, WCAG contrast, spacing drift, tiny targets and horizontal overflow. Consumers get it as `@texo/ui/quality` and the `texo-quality` CLI. Checks and what each ignores: `README.md`.

## Entry points
- `src/index.ts`: `checkPage`, `checkUrl`, `formatReport`, `annotate`, `snapshotName`.
- `src/measure.ts`: runs in the page and collects boxes and styles; `src/check.ts` turns them into issues.
- `src/cli.mts`: `texo-quality <url|file...>`.

## Rules
- Every issue names one element (`selector`), what was measured and what to change (`detail`).
- A new check documents what it deliberately ignores, with a fixture test for both sides.

## Never
- Depend on another workspace package (bundled standalone into `@texo/ui`).

## Checks
`pnpm --filter @texo/quality typecheck`, `pnpm --filter @texo/quality test` (needs Chromium: `pnpm --filter @texo/quality exec playwright install chromium`).
