# @texo/eslint-plugin

Guardrails for AI-written app pages, run by Oxlint as a JS plugin (ESLint v9 plugin API): allowed imports only, no raw colors or px, no raw HTML or scripts, no foreign network. Consumers get it as `@texo/ui/eslint`. Rule details: `README.md`.

## Entry points
- `src/index.ts`: the plugin, `recommended()` (an Oxlint config) and `lintSource()` / `lintSources()` (check pages in memory through the `oxlint` CLI).
- `src/rules/`: one file per rule.
- `test/`: rule tests (`@typescript-eslint/rule-tester`, TypeScript 6 API) and end-to-end Oxlint runs.

## Rules
- A rule refuses something an agent tends to write; every rule is `error` in the recommended config.
- Each rule change comes with valid and invalid cases in `test/rules.test.ts`.
- The API client is an option (`api: ['@app/api']`), never a fixed app name.

## Never
- Depend on another workspace package: it is bundled standalone into `@texo/ui`.

## Checks
`pnpm --filter @texo/eslint-plugin typecheck`, `pnpm --filter @texo/eslint-plugin test`.
