# @texo/cli

`texo init <dir>`: scaffolds a ready app (Vite + React + `@texo/ui`, the theme file, Oxlint guardrails, the manifest wired into the app's `AGENTS.md`, a first page, scripts for dev, check and the quality gate). `texo dev` starts the design workspace. Bundled into `@texo/ui` as its `texo` bin.

## Entry points
- `src/texo.mts`: the CLI (`pnpm texo <command>` from the repo root).
- `src/init.ts`: the scaffold; `DEFAULT_UI_SPEC` is the `@texo/ui` release tag new apps install.
- `src/init.test.ts`: scaffolds into a temp dir and checks the result.

## Rules
- After a `@texo/ui` release, bump `DEFAULT_UI_SPEC` to the new tag.
- What a new app gets (lint config, TypeScript version, scripts) matches this repo's toolchain.

## Never
- Import from `apps/`: `texo dev` starts `apps/workspace/tools/texo.mts` as a child process by path, never as an import.

## Checks
`pnpm --filter @texo/cli typecheck`, `pnpm --filter @texo/cli test`.
