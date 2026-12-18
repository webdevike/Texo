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
| `packages/cli` | `@texo/cli` | `texo init` (a ready app: theme file, guardrails, manifest wired into `AGENTS.md`, a first page) and `texo dev`. |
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

Blind agent test (fresh Claude, only the manifest, "a fleet savings dashboard, make it fun"): six runs, every page built and passed the guardrails. Three early runs wrote an invalid theme file (wrong number of accent colors, which the index did not state); with the index fixed, both new runs (Claude Code and a two-call lean runtime) passed every check, quality gate included, on the first try. A page costs $0.25 in Claude Code and $0.16 in the lean runtime. Pages, screenshots, token counts and costs are in `apps/catalog/proof/blind-test/`.

## Start an app

```sh
npx -p github:webdevike/Texo#ui-v0.4.0 texo init my-app    # or: pnpm texo init my-app from this repo
cd my-app && npm install && npm run dev
npm run check        # typecheck + guardrails + build
npm run quality      # quality gate against the running app
```

Consumers install `@texo/ui` from a release tag (no registry): `"@texo/ui": "github:webdevike/Texo#ui-v0.4.0"`. The package carries the library, `@texo/ui/eslint`, `@texo/ui/quality`, the CLI, `manifest.json`, `components/` and `tokens.schema.json`.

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
node packages/ui/release.mts --dry-run   # build the artifact into a temp dir, print it
node packages/ui/release.mts             # commit it to the ui-release branch and push tag ui-v<version>
```

The script regenerates the manifest, bundles the workspace packages into `@texo/ui` and refuses to reuse a tag.
