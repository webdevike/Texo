# @texo/catalog

Every `@texo/ui` component's examples in every preset, rendered from the manifest docs (`packages/manifest/docs/`). Playwright visual snapshots plus the quality gate per preset and category. Dev server on `:4400`.

## Entry points
- `src/app.tsx`: the catalog UI; `src/agent-page.tsx` + `agent-page.html`: a page an agent wrote, rendered for the blind test.
- `tests/catalog.spec.ts`: visual snapshots (`tests/__snapshots__/`) and the quality gate.
- `blind-check.mts`: judges a blind-test attempt; attempts and results live in `proof/blind-test/`.

## Rules
- The catalog only renders docs; a new example goes into `packages/manifest/docs/`, not here.
- Update snapshots only for an intended visual change and say so in the commit.

## Never
- Import `@mantine/*` (use `@texo/ui`) or anything from `examples/`.

## Checks
`pnpm --filter @texo/catalog typecheck`; visual: `pnpm --filter @texo/catalog dev`, then `pnpm --filter @texo/catalog test:visual`.
