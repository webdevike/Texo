# @texo/manifest

What an agent reads instead of guessing: `manifest.json` (the index: rules, allowed imports, tokens, one line per component) and `components/<Name>.json` (full props, do/don't, a complete example). Generated from `@texo/ui`'s types and the docs here; ships inside `@texo/ui`. Details: `README.md`.

## Entry points
- `docs/*.docs.tsx`: one `defineDocs([...])` per category; the catalog renders the same examples.
- `src/generate.ts`: writes `manifest.json` and `components/` (`pnpm --filter @texo/manifest generate`; `--check` fails on undocumented components).
- `src/rules.ts`: the agent rules and allowed imports in the index.

## Rules
- `manifest.json` and `components/` change only by running the generator; the `generated` gate fails when they are stale.
- Examples must pass the page guardrails (`@texo/eslint-plugin`).
- Sample data stays generic business data; nothing tied to one example app.

## Never
- Edit `manifest.json` or `components/` by hand.
- Use TypeScript 7 APIs in the generator: it loads the TypeScript 6 JS API (`typescript` from `catalog:typescript6`).

## Checks
`pnpm --filter @texo/manifest test` (regenerates and checks), `pnpm guard generated`.
