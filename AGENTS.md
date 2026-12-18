# Texo

Texo is a managed platform for business apps plus the component system its AI composes from. Each user reshapes their own views by asking in plain words; results stay on-brand because the AI composes only documented `@texo/ui` components and changes looks only through theme tokens. Product overview: `README.md`.

## Map

Read an app's or package's `CONTEXT.md` before changing it (workspace chat threads run in `apps/workspace`: read `apps/workspace/CONTEXT.md` first).

| Path | What it is |
|---|---|
| `packages/ui` | `@texo/ui`: Mantine as `Base*`, `Texo*` composites, the token theme. The only package apps install |
| `packages/tokens` | `@texo/tokens`: the theme contract, presets, contrast-safe resolution, the Mantine mapping |
| `packages/markdown` | `@texo/markdown`: streaming-safe markdown rendered with Texo components |
| `packages/ai-elements` | `@texo/ai-elements`: chat and agent UI (AI Elements patterns, AI SDK messages) |
| `packages/manifest` | `@texo/manifest`: the agent manifest, generated from ui types and component docs |
| `packages/eslint-plugin` | `@texo/eslint-plugin`: guardrails for AI-written pages, run by Oxlint |
| `packages/quality` | `@texo/quality`: the rendered-page quality gate (Playwright) |
| `packages/cli` | `@texo/cli`: `texo init` and `texo dev` |
| `apps/catalog` | Every component's examples in every preset; visual snapshots |
| `apps/workspace` | The design workspace (`:4200`): pages, Prototype, token editor, canvas, agent chats |
| `apps/platform` | `@texo/platform`: the managed-app engine (layers, pages, Ask AI, change loop, publish) |
| `examples/fuel` | Fleet fuel audit: one example platform app |
| `scripts` | The guard: `pnpm guard`, `pnpm icm`, the git hooks' commands |

## Commands

```sh
pnpm install          # also installs the git hooks (lefthook.yml)
pnpm check            # typecheck + lint + test (the pre-push hook)
pnpm guard            # every gate CI runs; `pnpm guard <gate>` for one
pnpm icm              # this file, CONTEXT.md files and README paths keep their shape
pnpm format <files>   # Prettier
pnpm --filter <package> <script>
```

## Rules

Enforced by hooks and CI (`README.md` § Guardrails); `--no-verify` only moves the failure to CI.

- Commits are Conventional Commits: `type(scope): subject`, type one of feat, fix, chore, docs, refactor, test, perf, build, ci.
- `packages/*` never import `apps/*` or `examples/*`; nothing outside `examples/` imports `examples/`. No workspace package cycles.
- `@mantine/*` only inside `packages/ui` (other allowed importers: `.dependency-cruiser.cjs`). Everywhere else use `Base*` from `@texo/ui`.
- Import another package by name through its exports, never by a relative path into it.
- Fleet fuel is one example app: nothing fuel-specific outside `examples/`.
- Shared dependency versions come from the catalog in `pnpm-workspace.yaml` (`"x": "catalog:"`).
- Generated files change only through their generators: `packages/manifest/manifest.json`, `packages/manifest/components/`, `packages/tokens/schema.json`, `packages/ui/src/mantine-base.ts`.
- Code is Prettier-formatted, every file (`scripts/format-baseline.txt` is empty and only shrinks).
- No unused files, exports or dependencies (`knip.jsonc`). A new app or package gets a `CONTEXT.md` and a row in the map above.
- No secrets in the repo (gitleaks).

## Where details live

- Gates, CI and branch protection: `README.md` § Guardrails.
- Theme contract, manifest, starting an app, releases: `README.md`; release notes: `CHANGELOG.md`.
