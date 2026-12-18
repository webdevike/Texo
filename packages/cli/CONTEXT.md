# @texo/cli

`texo init <dir>`: scaffolds a ready app (Vite + React + `@texo/ui`, the theme file, Oxlint guardrails, the manifest wired into the app's `AGENTS.md`, a first page, scripts for dev, check and the quality gate). `texo init <dir> --platform`: a platform app outside this repo (`texo.app.ts`, `config/tables.yaml`, the base layer, `load.ts` with sample rows in the gitignored `data/`), local first. In a folder with `texo.app.ts`, `texo gen | build | dev | load | watch | deploy` run the app's own `@texo/platform/cli` with Bun; elsewhere `texo dev` starts the design workspace. Bundled into `@texo/ui` as its `texo` bin.

## Entry points
- `src/texo.mts`: the CLI (`pnpm texo <command>` from the repo root).
- `src/init.ts`: the app scaffold; `DEFAULT_UI_SPEC` is the `@texo/ui` release tag new apps install.
- `src/init-platform.ts`: the platform app scaffold; `DEFAULT_PLATFORM_SPEC` follows `DEFAULT_UI_SPEC` (one release tags both).
- `src/init.test.ts`: scaffolds into temp dirs and checks the result.

## Rules
- After a release, bump `DEFAULT_UI_SPEC` to the new tag.
- What a new app gets (lint config, TypeScript version, scripts, dependency versions) matches this repo's toolchain.
- The platform scaffold's base pages pass the platform's layer guard (`apps/platform/src/layer-guide.md`).

## Never
- Import from `apps/`: `texo dev` starts `apps/workspace/tools/texo.mts` as a child process by path, and platform commands resolve `@texo/platform` from the app, never as an import.

## Checks
`pnpm --filter @texo/cli typecheck`, `pnpm --filter @texo/cli test`.
