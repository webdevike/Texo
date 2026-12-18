# @texo/platform

The managed-app engine: one shared base app, one layer per user on top. A user asks for a change; Claude edits only that user's layer; the platform builds it, shows Current | New, and Publish ships it (Cloudflare Worker + D1 via Alchemy). How layers, the loop, scope and Promote work: `README.md`.

## Entry points
- `src/cli.ts`: `gen`, `build`, `dev`, `load`, `watch`, `deploy`, run with cwd = an app folder.
- `src/index.ts` and the package exports: `./client` (data hooks for pages), `./worker`, `./api`, `./gen`, `./guard`, `./watch`, `./local` (the local stage), `./testing`, `./cli`.
- `src/guard.ts`: the layer guard (allowed imports, AST scan, theme tokens, viewer-neutral check); `src/build.ts` runs it.
- `src/shell/`: the platform chrome, the Ask AI panel (`assistant.tsx`) and `layer.tsx`, which mounts a user's pages.
- `src/pages.ts` (`pages.json` per layer), `src/router.tsx` (links, params, navigation), `src/assistant.ts` (Ask AI server side).
- `src/layer-guide.md`: what the change agent reads before the app's `base/CONTEXT.md`.

## Rules
- Platform code stays app-agnostic: an app reaches it only through `texo.app.ts`, `config/tables.yaml` and its layers.
- `src/shell/` may import `@mantine/*` (providers and styles); everything else uses `@texo/ui`.
- Changing the guard's allowlist changes what every app's agent may write: update `src/guard.test.ts` with it.

## Never
- Import from `examples/` or name an example app in code.

## Checks
`pnpm --filter @texo/platform typecheck`, `pnpm --filter @texo/platform test` (bun test).
