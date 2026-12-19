# Changelog

`@texo/ui` releases, tagged `ui-v<version>` on the `ui-release` branch, and from the next release `@texo/platform` at the same version, tagged `platform-v<version>` on the `platform-release` branch.

## Unreleased

### Release and `texo init`
- The release ships `@texo/platform` beside `@texo/ui`: `"@texo/platform": "github:webdevike/Texo#platform-v<version>"`. A platform app no longer has to live in this repo's `examples/`.
- `texo init <dir> --platform` scaffolds a platform app that runs on your machine with no cloud account: `texo.app.ts` (two sample users, Ask AI suggestions), `config/tables.yaml`, the base layer (a list page, a record page, the Ask AI chat, theme, `CONTEXT.md`), and `load.ts`, which loads `data/<table>.json` or `.csv` (gitignored, sample rows to start) into the database. `--ui` and `--platform-spec` pin other package specs.
- In a folder with `texo.app.ts`, `texo gen`, `build`, `dev`, `load`, `watch` and `deploy` run the app's own `@texo/platform` CLI (needs Bun).

### Platform
- Local stage: `texo dev` serves the app on `127.0.0.1` with its database in `.texo/local.sqlite`, and Ask AI works end to end on this machine (previews are kept builds at `/v/<id>/`, Publish rebuilds `dist/` and commits). The top bar's badge says `Local` or `Preview`.
- An optional `texo.dev.ts` (`TexoDevConfig`) sets the local database file (`database`, e.g. in a private directory outside the checkout) and Ask AI's agent-input audit hook (`onAgentInput`) for `texo dev`, `texo load` and `texo watch`.
- `.gitignore` names `.texo` with no trailing slash, so a `.texo` symlink is ignored too.
- `texo gen` never rewrites an existing migration: a schema change is a new additive `NNNN_tables.sql` (new tables, `ADD COLUMN`, views rebuilt) diffed against `config/tables.migrated.json`, so the local database keeps its rows and Ask AI's change history. Changes that would lose rows are refused; the seed migration is written once; app tables may not take the platform's table names.
- Real data: an app's `load.ts` (`TexoLoad`) puts rows into the local database outside migrations, from a gitignored data directory: `texo load --stage local`. Customer data never goes in Git or a seed migration.
- Queries: `sort` (`-past_due,name`) and `limit` on lists, `<date field>_from`/`_to` on any date field, sums grouped by several fields (`useSum('t', ['office', 'status'])`) with `sort` and `limit`. Scope values may be lists (`{office_id: [5, 6]}`).
- `useRows` returns `total` and `truncated`; a list cut at the read limit shows a quiet notice instead of wrong totals.
- `GET /api/t/<table>/<id>` answers `200 null` for a missing or out-of-scope row (no console 404 on a scoped detail page).
- `PATCH` and `DELETE /api/t/<table>/<id>` apply the user's scope: a row outside it answers `404` and is left unchanged.
- Ask AI is a personal assistant: each user's conversation lives in the Worker (`assistant_*` tables, a migration `texo gen` writes once). Within the user's role and scope it answers questions from their rows (short replies plus a small table, number or chart), changes the app as a draft refined over rounds (Current | New per round, Publish, Discard, back to an earlier round), changes records through a confirm card (role, scope and staleness checked again on Confirm), explains the app, and asks one clarifying question with tap-to-answer options when a request is ambiguous. New `@texo/ai-elements` parts: bubbles, typing dots, reply chips, question card, work card, action card, data view.
- Publish commits `feat(<layer>): publish <id>` with Prettier-formatted layer files, and leaves nothing staged when a hook refuses the commit. The watcher takes a target (workers.dev or local) and an `onAgentInput` hook that sees the exact input sent to the model.
- ⌘K finds records in the database: the palette queries `GET /api/search` as you type (the `search` template fields, LIKE, the viewer's scope, 5 per kind) instead of filtering the first 1,000 rows of each kind in the browser. An exact title match ranks first, then title prefixes, then other matches.
- A ⌘K search kind may rank same-named records with `prefer` (`{field: 'status', value: 'active'}`, a list of such hints, or `'home'` for the rows in the viewer's new `home` scope), within each tier before newest first, in the palette and on the list's `?q=`; `texo gen` validates it.
- The Worker answers `HEAD` like `GET` without a body on every route: `HEAD /techs` on `texo dev` or a cloud stage is 200, no longer 404.
- Ask AI's empty-state suggestions come from `suggestions` in `TexoAppConfig` (or per user).
- Ask AI keeps personal data from its model: `pii: true` on a field or a table in `config/tables.yaml` (carried into the generated config and row types), and `assistant.dataToModel` in `texo.app.ts`: `redacted` (the default: personal values become placeholders like `«customers_17.name»`), `aggregates` (ids, counts, sums and averages of non-personal numbers; no row values) or `full` (demo data). The user still sees every real value: data views are built by the Worker from the query, placeholders in replies are filled in for the user, and the confirm card shows real values. Stored personal values typed into the chat or a change request reach the model and the builder as placeholders.
- Ask AI replies stream word by word: the watcher streams Claude's answer (`stream-json`), each step's bubbles go to the Worker as they are written and fill in on the page (polled every 250 ms while a turn runs; `AssistantMessage.streaming`, `TexoBubbles streaming` reveals new words one at a time), and a sent message and the typing dots show at once. Streamed text takes the same privacy path as the final reply.
- A change round's card says what the builder is doing now (the page it writes and its line count, each check, each fix), from a new `changes.activity` column (`texo gen` writes `NNNN_activity.sql` once).
- Ask AI shows what it does as an activity tree (after Relay's): a reply's thinking summary, each query with its row count and each page it read; a change round's thinking, the page spec or each file it wrote, every check with its result or failing message, and the build. Live, it is open with a "Thinking… 4.3s" row and a dot-grid spinner; done, it folds to "Worked 8s · 3 steps"; a tap opens a step's real detail. The steps are AI SDK message parts: `AssistantMessage.activity` and `AssistantChange.activity` (`{parts, live, seconds}`) replace the five generic `steps` of a change (`AssistantStep` is gone), from a new `changes.parts` column (`texo gen` writes `NNNN_parts.sql` once). The model's thinking comes from Claude Code's thinking summaries (`showThinkingSummaries`), never raw thinking. New in `@texo/ai-elements`: `TexoActivityTree`, `TexoSpinner`, `TexoBubbles activity`; `TexoWorkCard` takes `activity` in place of `steps`.
- Quality gate: a draft round is ready only after the app's guardrails (every Texo Oxlint rule, as the app's own guardrails test runs them, on the `.ts`/`.tsx` files it changed; a publish runs them too, so a page with `gap={4}` never ships) and type check on the files it changed, the layer build and a render smoke of each changed page in headless Chromium (no console errors, no error boundary). A failed check goes back to the builder with its errors at most twice; so does a page the layer guard refuses, with the guard's own error. The builder's guide lists the guardrails (spacing and size tokens instead of raw pixels, theme colors, imports, no raw HTML, no network of its own). A change that still fails says so once, on its card, in one plain sentence ("I couldn't make that change: the Techs page used code the app doesn't allow, even after 2 tries to fix it."), with the technical error (no stack, no absolute paths) behind a Details disclosure (`TexoWorkCard details`, `AssistantChange.details`); the chat bubble only says the app is unchanged. `@texo/platform` now depends on `playwright`, `@texo/eslint-plugin` and `oxlint`.
- `POST` and `PATCH` on the table API keep their values in the user's scope: a scoped field outside the scope, or a `ref` to a row outside it, answers `403` (assistant proposals use the same check).
- `TexoQuestion` has no text field of its own: the chat's prompt input is the one field for another answer (the card says "Or type your own answer below").
- Ask AI never spins forever on `texo dev`. Uncommitted changes in the app no longer stop the change loop: it still answers questions, and a change waits until the checkout is clean (the panel says "Ask AI is paused: the app has uncommitted changes…"), then starts on the next poll. When the loop stops, its open turns fail in the chat with the reason, new messages are refused until it runs again, and `texo dev` restarts it after 5 s. Without a Git checkout the panel says Ask AI is off.
- The layer guard reads imports from the AST: copy like "Autopay or import" no longer fails a page.
- `memoryD1(appDir, path?)` persists to a file, and its `batch` reports `meta.changes` in one transaction, like D1.
- Ask AI takes you to the page a change made or changed: a ready round's and a publish's message ends with a link to it (`AssistantMessage.link`, `{label: 'Open Top techs', to: '/top-techs'}`; a detail page opens the record you are on or last saw, else its list), drawn with the new `TexoPageLink` and opened in place with the new `AssistantProps.open(to)`. A preview opens on that page with New showing, and Publish lands there, without a reload. The watcher sends the page with `ready` (`opens`). Update an app's `Assistant.tsx` like `texo init`'s: take `open` and draw `message.link`.
- On a narrow screen Ask AI is a bottom sheet instead of a full-screen drawer, after the Apple Maps sheet: a drag handle and three snaps (peek: one bar with what it is doing, "Building it… 3.2s", or its last reply; half; full), a tap on the peek bar opens it to half, the keyboard opens it full. While a change runs and once its preview is ready it drops to peek so the page shows, and Current | New with Publish stay on the peek bar. The page behind stays in use; it respects the safe areas and reduced motion. The desktop panel is unchanged.
- A reply that says several messages keeps its steps in order with them, as Relay's chat does: each message shows the steps that ran before it, and the final answer its own (`AssistantMessage.activity`), live and after a reload. Before, the whole turn's steps sat above its first message.

### Repository
- `pnpm icm` skips workspace packages git does not track, so an app dropped into `examples/` without committing it needs no row in `AGENTS.md` or a `CONTEXT.md`.

## 0.5.0 (2026-12-18)

### AI Elements (`@texo/ai-elements`, bundled)
- Chat and agent UI on Texo components and theme tokens, following every preset: the shadcn/ui AI Elements patterns as `TexoChat`, `TexoMessage`, `TexoMessageScroller` (follows a streaming reply, keeps your place when you scroll up), `TexoPromptInput`, `TexoSuggestion`, `TexoModelSelector`, `TexoContext`, `TexoCheckpoint`, `TexoReasoning`, `TexoTool`, `TexoConfirmation`, `TexoPlan`, `TexoQueue`, `TexoTask`, `TexoChainOfThought`, `TexoSubagent`, `TexoSources`, `TexoInlineCitation`, `TexoTerminal`, `TexoFileTree`, `TexoStackTrace`, `TexoTestResults`.
- Every agent step is a `TexoTraceStep` inside a `TexoTrace`: icon, a title in the tense of its status, expandable detail.
- `TexoMessageParts` renders an AI SDK `UIMessage` (text, reasoning, tool calls, approvals, files, sources) without depending on `ai`.

### Markdown (`@texo/markdown`, bundled)
- `TexoStreamingMarkdown`: GitHub-flavored markdown for model output, safe to stream (half-written markdown is completed, no raw markers flash), sanitized (no raw HTML, `javascript:` or `data:` URLs; link and image prefixes), rendered with `Base*` components; only the last block re-renders while streaming.
- `TexoCodeBlock`: language label and copy button; `highlight` uses `BaseCodeHighlight` and the app's highlight adapter.

### Release and `texo init`
- The artifact carries both packages as `@texo/ui/ai-elements` and `@texo/ui/markdown`. Apps import them as `@texo/ai-elements` and `@texo/markdown`: new apps get the aliases in `vite.config.ts` and `tsconfig.json`. Existing apps: copy the `resolve.alias` and `paths` entries a fresh `texo init` writes.
- The manifest documents both packages (categories "AI chat" and "AI agent steps") and the guardrails allow importing them. Its examples use neutral business sample data.

### Platform (`@texo/platform`)
- Ask AI: an integrated, resizable side panel (a drawer on narrow screens) for asking for changes. The chat is itself a page of the app's layers (`base/Assistant.tsx`), built from `@texo/ai-elements`, so a user can ask for a different chat; a broken user chat falls back to the base one.
- Pages with real URLs: each layer's `pages.json` lists `{path, file, title, nav}` (`/orders/:id` style params); deep links and reloads open the page; pages get `Link`, `useParams`, `useNavigate`, `href` and `useRow` from the app's API module. A page on a route with params reads only rows in the viewer's scope.

### Repository
- Guardrails: one `pnpm guard` (lockfile, catalog, docs shape, Conventional Commits, Prettier, Oxlint, typecheck, package boundaries, unused code, generated files, secrets, tests, build), git hooks through lefthook, CI job `guard`, branch protection on `main`.

## 0.4.0 (2026-12-18)

### Toolchain
- Guardrails run under Oxlint: `texo init` writes `.oxlintrc.json` (the `@texo/ui/eslint` plugin through `jsPlugins`) and `npm run lint` is `oxlint`. ESLint and `@typescript-eslint/parser` are no longer needed; `oxlint` is the optional peer dependency instead. Existing apps: replace `eslint.config.js` with the `.oxlintrc.json` a fresh `texo init` writes.
- `recommended()` returns an Oxlint config; `lintSource()` runs the `oxlint` CLI.
- New apps typecheck with TypeScript 7.1.

## 0.3.0 (2026-12-18)

Texo is now a monorepo and the whole product: the component system plus the managed platform.

### Theme tokens (`@texo/tokens`, bundled)
- One typed token contract replaces the raw theme config: preset, primary and accent colors, font, type scale, spacing, radius, density, surfaces, borders, sidebar, table, color scheme. Every value comes from a closed set; `parseTokens` rejects anything else with a readable message; JSON Schema in `tokens.schema.json`.
- Five presets: Calm, Bold, Fun, Compact, Dark.
- Contrast is resolved, not hoped for: in every preset, scheme, primary color and surface, body text reaches 7:1 and secondary, palette, filled and light-variant text 4.5:1. Mantine texts drawn in fixed shades (input errors, notification descriptions, slider marks, weekend and outside calendar days, progress labels, the active page, diff gutters, JSON viewer) use the safe colors too.
- The header color-scheme toggle now persists and undoes (the scheme lives in the tokens).

### Components (`@texo/ui`)
- Every Mantine 9 component and hook as `Base*` / `useBase*`: core, charts, dates, notifications, modals, spotlight (`createBaseSpotlight` for an own store), dropzone, carousel, form, code highlight.
- Business composites: `TexoPageShell`, `TexoSection`, `TexoKpiRow`, `TexoStat`, `TexoTableView` (search, filters, date range, sort, pagination, states), `TexoRecordDetail`, `TexoListDetail`, `TexoFilterBar`, `TexoDateRangePicker`, `TexoAsync` with empty, loading and error states.
- Badges and nav section labels in sentence case; grouped avatars overlap 8px so initials stay readable.

### For agents
- `manifest.json`: a ~9k-token index (rules, allowed imports, tokens, every component as purpose and key props) plus `components/<Name>.json` per component (full props, do/don't, a complete example, the Texo types it needs), read only for the components a change uses.
- Guardrails (`@texo/ui/eslint`): allowed imports only, no raw colors or px, no raw HTML or scripts, no foreign network.
- Quality gate (`@texo/ui/quality`, `texo-quality <url>`): overlap (including text hidden under stacked boxes), clipped text, WCAG contrast, spacing drift, tiny targets, horizontal overflow.
- `texo init <dir>`: a ready app with the theme file, guardrails, the manifest wired into `AGENTS.md` and a first page.

### Breaking
- `TexoThemeProvider` takes `tokens` (a theme file) instead of a raw theme config.
- The release tool moved to `packages/ui/release.mts`.
