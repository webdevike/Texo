# Blind agent test

A fresh Claude (Sonnet) gets only the Texo manifest and one request: "a fleet savings dashboard, make it fun". It writes `Page.tsx` and `theme.json`; nothing else in the repo is visible to it.

- Claude Code runs: a temp folder with `texo/manifest.json` (the ~9.3k-token index), `texo/components/<Name>.json` and `PROMPT.md`; `claude -p --model sonnet --setting-sources '' --strict-mcp-config --allowedTools Read Write Glob`. Raw output in `claude-result.json`.
- Lean runtime runs (`lean-runtime.mts`): two model calls, no agent harness. Call 1: index + request, answers the component names. Call 2: index + those components' detail files + request, answers both files. Tokens and cost in `lean-runtime.json`.
- Judge: `bun blind-check.mts <attempt>` in `apps/catalog` (catalog dev server on :4400). Guardrails (`lintSource`), theme file (`parseTokens`), typecheck, vite build, quality gate on the rendered page, `page.png`. Verdict in `result.json`.

| Attempt | Runtime | Manifest | Guardrails | Theme | Build | Quality gate | Cost |
|---|---|---|---|---|---|---|---|
| 1 | Claude Code, 21 turns | first index | pass | pass | pass | pass | $0.27 |
| 2 | Claude Code, 21 turns | index without accent count | pass | fail: 3 accentColors | pass | blocked by theme | $0.28 |
| 3 | Claude Code, 21 turns | index without accent count | pass | fail: 2 accentColors | pass | blocked by theme | $0.25 |
| 4 | lean, 9 components | index without accent count | pass | fail: 3 accentColors | pass | blocked by theme | $0.16 |
| 5 | Claude Code, 7 turns | current (accentColors "exactly 4") | pass | pass | pass | pass | $0.25 |
| 6 | lean, 9 components | current | pass | pass | pass | pass | $0.16 |

Attempts 2 to 4 failed only on the theme file: the index did not say how many accent colors a theme takes. The index now says "array of exactly 4"; attempts 5 and 6 pass every check on the first try. Attempt 3 also exposed a Pagination contrast bug in Texo itself, fixed in `packages/ui/src/mantine-contrast.css`.

## Cost per change

Sonnet rates that reproduce the billed totals exactly: $2/M input, $10/M output, $4/M one-hour cache write (the CLI always writes one-hour cache). Cache reads at $0.20/M are an assumption (10% of input).

- Claude Code: $0.25 to $0.28 per page. Its own system prompt and tools, re-sent every turn, dominate (140k to 210k input tokens for ~20k tokens of Texo docs).
- Lean runtime as billed here: $0.16 per page (30k input tokens, 4k output), all input written to cache because each run is cold.
- Lean runtime with the index cached across requests: about $0.07 for a new page (index read from cache, ~10k tokens of component detail, ~4k output) and about $0.02 to $0.04 for an edit to an existing page (fewer detail files, a diff-sized answer). Estimate, not measured.
