# Texo

Texo (Latin "I weave") is a managed platform for business apps plus the component system its AI composes from. A business gets a base app on its data; each user reshapes their own views by asking for changes in plain words ("make this dashboard more fun"), and every result stays on-brand and readable because the AI can only compose documented components and change looks through theme tokens.

## Repository

pnpm monorepo (`pnpm install`, Node 22+, Bun for the platform and the manifest generator). Typecheck with TypeScript 7.1 (`tsc`, the native compiler), lint with Oxlint (`.oxlintrc.json`). The manifest generator, the platform's page guard and the guardrail rule tests use the TypeScript 6 JS API, installed as `typescript` from `@typescript/typescript6` in those packages only (`catalogs.typescript6` in `pnpm-workspace.yaml`).

| Path | Package | What it is |
|---|---|---|
| `packages/ui` | `@texo/ui` | Every Mantine 9 component and hook under stable `Base*` / `useBase*` names (core, charts, dates, notifications, modals, spotlight, dropzone, carousel, form, code highlight), `Texo*` business composites (page shell, section, KPI row, stat, table view with filters/sort/pagination, record detail, list-detail, filter bar with date range, async/empty/loading/error states), `TexoThemeProvider`. The only package apps install. |
| `packages/ai-elements` | `@texo/ai-elements` | Chat and agent UI (the shadcn/ui AI Elements patterns on Texo components): chat, messages, a scroller that keeps your place while a reply streams, prompt input, reasoning, tool calls, approvals, plans, sources and more, plus a typed adapter for AI SDK `UIMessage` parts. |
| `packages/markdown` | `@texo/markdown` | Streaming-safe markdown on Texo components (a slim Streamdown): repairs half-written markdown, sanitizes it, re-renders only the block that changed. |
| `packages/tokens` | `@texo/tokens` | The theme contract: closed token sets (preset, primary color, font, type scale, spacing, radius, density, surfaces, color scheme...), six presets (Crisp, the default, plus Calm, Bold, Fun, Compact, Dark), contrast-safe color resolution, the Mantine mapping and the theme-file JSON Schema. |
| `packages/manifest` | `@texo/manifest` | The agent-facing manifest, generated from the ui types and `docs/*.docs.tsx`: `manifest.json` (index, ~9k tokens) and `components/<Name>.json` (one per component). |
| `packages/eslint-plugin` | `@texo/eslint-plugin` | Guardrails for AI-written pages, run by Oxlint as a JS plugin: allowed imports only, no raw colors or px, no raw HTML or scripts, no foreign network. `lintSource()` for checking a page in memory. |
| `packages/quality` | `@texo/quality` | The quality gate: overlap, clipped text, WCAG contrast, spacing drift, tiny targets and horizontal overflow, measured on the rendered page (Playwright). CLI `texo-quality <url>`. |
| `packages/cli` | `@texo/cli` | `texo init` (a ready app: theme file, guardrails, manifest wired into `AGENTS.md`, a first page; `--platform` for a platform app), `texo dev` and, in a platform app, its platform commands. |
| `apps/catalog` | | Every component's examples in every preset, from the same docs. Playwright visual snapshots plus the quality gate per preset and category. |
| `apps/workspace` | | The Texo design workspace (`:4200`): pages, prototype requests, the token editor, canvas and agent chats. |
| `apps/platform` | `@texo/platform` | The managed-app engine: one base app, one layer per user, the `claude -p` change loop, preview, publish and promote. See its README. |
| `examples/fuel` | | Fleet fuel audit, a platform app (Cloudflare Worker + D1 via Alchemy). |

## The theme contract

Looks change only through tokens. A theme file is a preset plus overrides, and layers merge by spreading:

```json
{ "preset": "fun", "primaryColor": "orange", "colorScheme": "dark" }
```

Every value comes from a closed set (`parseTokens` rejects anything else, with a message an agent can act on). Resolution enforces contrast in every preset, scheme, primary color and surface: body text 7:1 and secondary, palette and filled text 4.5:1 (WCAG AA), including Mantine's `light`, `filled`, `outline` and `subtle` variants and the texts Mantine draws in fixed shades. Presets: **Crisp** (the default for new apps: warm-tinted grays, Inter at 14px, semibold titles, hairlines, short rows, one indigo accent; modeled on the taste of Linear), **Calm** (neutral, Inter), **Bold** (strong borders, Space Grotesk), **Fun** (rounded Nunito, tinted surfaces), **Compact** (dense), **Dark**.

## The agent manifest

An agent reads `manifest.json` first: the rules (hierarchy first, no card soup, tokens only, Tabler icons only), the allowed imports, the tokens and every component as `Name: purpose [key props]`. It then reads `components/<Name>.json` only for the components it uses: full props (`type = default (required) - description`), do/don't and a complete example file. Regenerate after changing ui or docs:

```sh
cd packages/manifest && bun src/generate.ts --check   # fails on undocumented components
```

Blind agent test (fresh Claude, only the manifest, "a sales savings dashboard, make it fun"): six runs, every page built and passed the guardrails. Three early runs wrote an invalid theme file (wrong number of accent colors, which the index did not state); with the index fixed, both new runs (Claude Code and a two-call lean runtime) passed every check, quality gate included, on the first try. A page costs $0.25 in Claude Code and $0.16 in the lean runtime. Pages, screenshots, token counts and costs are in `apps/catalog/proof/blind-test/`.

## Start an app

```sh
npx -p github:webdevike/Texo#ui-v0.5.0 texo init my-app    # or: pnpm texo init my-app from this repo
cd my-app && npm install && npm run dev
npm run check        # typecheck + guardrails + build
npm run quality      # quality gate against the running app
```

Consumers install `@texo/ui` from a release tag (no registry): `"@texo/ui": "github:webdevike/Texo#ui-v0.5.0"`. The package carries the library, `@texo/ui/ai-elements` and `@texo/ui/markdown` (apps import them as `@texo/ai-elements` and `@texo/markdown`: `texo init` aliases both in `vite.config.ts` and `tsconfig.json`), `@texo/ui/eslint`, `@texo/ui/quality`, the CLI, `manifest.json`, `components/` and `tokens.schema.json`.

A platform app (per-user layers, Ask AI, the data API) lives in its own folder or repo, outside this one:

```sh
npx -p github:webdevike/Texo#ui-v<version> texo init my-app --platform   # --ui / --platform-spec <npm spec> to pin others
cd my-app && npm install && npx texo gen && npx texo load --stage local && npx texo dev
```

It installs `@texo/platform` from its own release tag (`"@texo/platform": "github:webdevike/Texo#platform-v<version>"`), runs on this machine with no cloud account, and needs Bun: in a folder with `texo.app.ts`, `texo gen | build | dev | load | watch | deploy` run the app's `@texo/platform` CLI. Real data goes in the gitignored `data/` folder and into the database through `load.ts`, never into git.

## Develop

```sh
pnpm typecheck && pnpm lint && pnpm test                 # everything
pnpm --filter @texo/catalog dev                          # catalog on :4400
cd apps/catalog && npx playwright test                   # catalog visual snapshots + quality gate (65 pages)
node packages/quality/src/cli.mts "http://localhost:4400/?preset=fun&view=all&category=Charts"
pnpm texo dev                                            # the workspace
```

The catalog takes `&primary=<color>&scheme=dark` to check other primary colors and schemes.

## Release

Bump `packages/ui/package.json`, add a `CHANGELOG.md` entry, then:

```sh
node packages/ui/release.mts --dry-run   # build both artifacts into temp dirs, print them
node packages/ui/release.mts             # push ui-release + ui-v<version> and platform-release + platform-v<version>
```

The script regenerates the manifest, bundles the workspace packages into `@texo/ui`, packages `@texo/platform` at the same version (its source without tests, `@texo/tokens` copied in, `catalog:` versions resolved) and refuses to reuse a tag. `npm pack` in a dry-run tree makes a tarball an app can install as a `file:` dependency.

## Guardrails

Agents and people cannot commit or merge what the rules forbid. Every gate is part of `pnpm guard` (`scripts/guard.mts`) and runs three ways:

- **On commit** (`lefthook.yml`, installed by `pnpm install`): the pre-commit gates on the staged files, in parallel; the commit message; `pnpm check` before a push.
- **In CI** (`.github/workflows/ci.yml`, job `guard`): `pnpm install --frozen-lockfile`, then every gate on the whole repo, on every push and pull request. `git commit --no-verify` skips the hooks, never CI.
- **Locally**: `pnpm guard` runs every gate; `pnpm guard <gate>` runs one.

| Gate | Fails on | Pre-commit |
|---|---|---|
| `lockfile` | `pnpm-lock.yaml` out of date with a `package.json` | when a manifest changes |
| `catalog` | a package pinning its own version of a catalog dependency; one dependency at different ranges | when a manifest changes |
| `icm` | `AGENTS.md` over 60 lines or missing a package; `CLAUDE.md` not `@AGENTS.md`; a package without `CONTEXT.md` or over ~600 tokens; a doc without an H1; a backticked path that does not resolve | yes |
| `commits` | a commit on the branch that is not a Conventional Commit | commit-msg hook |
| `format` | a file Prettier would change (`scripts/format-baseline.txt`, now empty, only shrinks) | yes |
| `lint` | Oxlint errors (`.oxlintrc.json`) | yes |
| `typecheck` | TypeScript 7.1 errors | the touched packages (deletions too) and their dependents |
| `boundaries` | `packages/*` importing `apps/*`; anything outside `examples/` importing it; `@mantine/*` outside `packages/ui`; relative imports into another package; unresolvable imports (`.dependency-cruiser.cjs`); workspace package cycles | yes |
| `knip` | unused files, exports and dependencies (`knip.jsonc`) | CI only |
| `generated` | `manifest.json`, `components/`, the tokens `schema.json` or `mantine-base.ts` out of date with their generators | when ui, tokens or manifest change |
| `secrets` | a secret in the staged changes or the branch's commits (gitleaks; `brew install gitleaks`) | yes |
| `test`, `build` | failing tests, a broken build | pre-push runs `pnpm check` |

An allowlist entry (Mantine importers in `.dependency-cruiser.cjs`, ignores in `knip.jsonc`, `scripts/format-baseline.txt`) carries its reason; stale `knip.jsonc` ignores and formatted baseline files fail the gate, so these lists only shrink.

### Branch protection for `main`

`main` has a classic branch protection rule (applied 2026-12-18):

- Require a pull request before merging; required approvals: 0 (agents open the PRs; CI is the reviewer of record).
- Require status checks to pass before merging: `guard`; require branches to be up to date before merging.
- Do not allow bypassing the above settings.
- Force pushes and deletions stay blocked (the defaults).

The same rule from the CLI:

```sh
gh api -X PUT repos/webdevike/Texo/branches/main/protection --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["guard"] },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
```

The release script pushes the `ui-release` and `platform-release` branches and `ui-v*` and `platform-v*` tags, not `main`, so it is unaffected.
