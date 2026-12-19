# Texo spike: page changes as a short spec instead of TSX

Spike only: branch `spike/page-spec` (pushed, not merged). Fuel demo data, Dana (admin, all 12 trucks). No PCC data.

## Answer
With the same default model (`claude-fable-5-2`, what `claude -p` picks with no `--model`) and the same asks, the spec
path finished **5x to 16x sooner**, and the first piece of the page showed **4x to 40x sooner**: 2.4 to 12.4 s done
vs 36 to 64 s ready. Output was about **9x smaller** (0.3 to 1.3 KB vs 8 to 10 KB). Every spec parsed with 0 errors and
rendered on the real page with real scoped data. The look matched, because both paths draw with the same Texo
components. The spec path gave up two things the code path did: (1) it can't bind to state that lives in the page
(Overview's 7/30/90 day switch), and (2) it can't compute a value per invoice and then group those values (the code
path's "share of gallons bought at a fair price"). Because of (2), the spec score had only one factor, so edit (c),
"weight efficiency double", had nothing to weigh and changed nothing.

Recommendation: **hybrid.** Use the spec for added blocks (charts, tables, stats, scores) on existing pages and for new
data pages. Keep TSX for page-local state, custom interaction and anything the spec rejects. Details below.

## Timings (one run each, local stage, Mac mini)
"First visible" for code is preview ready: until the build passes, the user sees only the work card's progress line.
For spec it is the first statement the streaming parser can draw (the section shell), and "first block" is the first
Table/Chart/Stats whose data subtree has fully parsed. Spec times include `claude` CLI startup. The page then takes
about 0.9 s to load with its data (Playwright, `shots/timings.json`), the same as the code path's page.

| Ask | Path | Model | First visible | First block | Done / ready | Output | Errors |
|---|---|---|---|---|---|---|---|
| a. score per truck, top 3 | code | fable-5-2 (default) | 63.6 s | 63.6 s | **63.6 s** | 8,346 chars (258-line page + pages.json) | first answer was empty, so the layer guard refused it (8 s); retry passed the gate |
| a | spec | fable-5-2 | 7.9 s | 11.8 s | **12.4 s** | 1,115 chars, 8 lines, 1,128 out tokens | 0 |
| a | spec | sonnet-5-5 | 3.5 s | 6.1 s | **6.6 s** | 1,248 chars, 942 tokens | 0 |
| b. overpaid per truck chart on Overview | code | fable-5-2 | 39.3 s | 39.3 s | **39.3 s** (PR #9 baseline ~55 s) | 10,342 chars (whole Overview rewritten, 45 diff lines) | 0, gate passed first try |
| b | spec | fable-5-2 | 1.0 s | 1.7 s | **2.4 s** | 335 chars, 5 lines, 152 tokens | 0 |
| b | spec | sonnet-5-5 | 0.7 s | 1.3 s | **1.9 s** | 362 chars, 166 tokens | 0 |
| c. edit a: "weight efficiency double and show top 5" | code | fable-5-2 | 35.8 s | 35.8 s | **35.8 s** | 8,672 chars (whole page again) | 0 |
| c | spec | fable-5-2 | 4.2 s | 8.0 s | **8.5 s** | 1,267 chars (whole program again) | 0 |
| c | spec | sonnet-5-5 | 3.2 s | 6.1 s | **6.4 s** | 1,343 chars | 0 |

Where the code path's time goes (watcher log, `runs/code-*.json` events): the gate (Oxlint guardrails, type check,
build, headless render smoke) takes about 2.4 s. Almost all the rest is the model writing 8 to 10 KB of TSX. On ask a,
the retry's first source line came about 24 s after the call started.

## Side by side (`shots/`)
| Ask | Code path | Spec path |
|---|---|---|
| a | `shots/code-a.png`: new "Truck scores" page, ring gauges for the top 3, a 2-factor score (price over fair per gallon + share of gallons bought at a fair price), a note on the missing data | `shots/spec-a.png`: a section at the top of Trucks, a table with "Top 3" badges, a 1-factor score (price over fair per gallon), a dimmed note on the missing data. Sonnet: `shots/sonnet-a.png` |
| b | `shots/code-b-focus.png`: bar chart above Suppliers, tied to the page's 7/30/90 switch, `$` axis | `shots/spec-b-focus.png`: the same chart at the bottom, fixed to 90 days, axis without `$` |
| c | `shots/code-c-top-focus.png`, `shots/code-c-focus.png`: top 5, price factor counts 2/3 | `shots/spec-c.png`: top 5 badges, and the note says the double weight could not apply. Sonnet: `shots/sonnet-c.png` (shows only 5 rows) |
| streaming | n/a (nothing shows until the build passes) | `shots/stream-spec-a-{1-shell,2-mid,3-block,4-done}.png`: the section title and description at 8.4 s, the table at 11.8 s |

Both paths correctly said that fuel has no deliveries, miles or mpg data, and scored on fuel buying only.

## What the spec could not express (3 asks plus 1 edit)
1. **Page-local state** (b): the chart ignores Overview's range switch, because a spec block can only read its own
   query. The code path wired it in. This would hit almost every "add X to Overview".
   Fix: let a page expose named params (`$range`) that spec blocks read. lang-core already has `$variables`.
2. **Compute per row, then group** (a, c): `Totals` is the server's `useSum`, so a conditional per-invoice value can't be
   summed per truck. Because of that, edit c was a no-op on the spec side.
   Fix: a client `Group(source, by, [Agg(...)])` over `Records` + `Compute`, about 40 lines.
3. **Placement**: `Add(page, top|bottom)` only. The code path put the chart above Suppliers. Fix: named slots in base
   pages (`<TexoSpecSlot name="after-chart"/>`).
4. **Visual extras**: no ring gauges, axis formats or per-row colors. The code page in (a) is richer (`shots/code-a.png`).
   These are renderer gaps (chart `valueFormatter`, a Score cell), not language limits.
5. **Not tried, needs code anyway**: forms and record writes (`createRow`), modals, detail pages with `useParams`
   (possible as a spec with a `Param` source), and the Assistant chat page.

How often the code fallback would be needed: count the 3 asks here plus the 3 page asks recorded in
`examples/fuel/README.md` § Proof (Dana's theme ask is JSON, so it is left out). That is 6.
- The spec covers 4 today, with gaps: a, b (fixed range), Dana's "total overpaid + chart per supplier", and Sam's
  "only the last 2 weeks". Sam's ask works as a spec page that replaces his Invoices page, but it loses that page's
  sparklines.
- It needs code for 2: c (needs `Group`) and Sam's "date range picker + invoice modal" (a modal plus a picker).
- So today the fallback runs on about 2 of 6. With items 1 and 2 below, only the modal needs code (1 of 6).

## Risks
- **Bundle and dependency**: `@openuidev/react-lang` pulls `@openuidev/devtools` and `observability`, and is 1.x
  (1.3.1 published 2026-12-17). Pin the version or vendor only `lang-core` as Relay did (`~/Eva/work/openui-fork`).
- **Hook order while streaming**: data blocks remount when their source shape changes (keyed by shape). That is
  correct, but it refetches as a block's source fills in. Fine with a local stage; check the request count on workers.dev.
- **Silent drops**: lang-core drops an invalid node and keeps the rest of the page. That helps streaming, but a wrong
  field name shows as an empty column, not an error. The platform should reject a final program that has `errors`,
  `unresolved` or unknown fields against `config/tables.yaml`. This is cheap: parse plus a schema check in ms, instead
  of a 2.4 s gate.
- **Two ways to write a page**: the builder must choose spec or TSX per ask. A wrong choice costs a retry. Spec first
  and TSX on rejection keeps the worst case at today's time + about 5 s.
- **Expression language** (`spec/expr.ts`): a parser and a tree walker over whitelisted functions, with no `eval` and
  no property access beyond row paths. It needs fuzz tests before it ships.
- **Model judgment didn't change**: the 1-factor score was the model's choice under a smaller vocabulary. A richer
  library brings back the code path's design latitude.

## Smallest real implementation (hybrid)
1. `@texo/ui`: ship `TexoSpec` + `texoSpecLibrary` from this branch (`packages/ui/src/spec/`), with lang-core vendored
   or pinned, plus `Group`, page params (`$name` from a host page) and chart value formats.
2. Platform: a layer may hold `<Name>.spec` (a whole page) and `<Page>.<slot>.spec` (blocks in a base page's
   `TexoSpecSlot`). `build.ts` embeds specs as strings, so there is no TSX build for them. The guard validates each
   program: parse with 0 errors, tables and fields from `config/tables.yaml`, expressions parse.
3. `watch.ts`: the builder first gets the spec prompt (`texoSpecLibrary.prompt()` + app CONTEXT, about 8 KB of input
   vs the code path's 60 KB) and streams the spec to the preview as it parses (the work card can show the live block).
   On a rejected program, or an ask the spec can't express (the model answers `NEEDS_CODE`), fall back to today's TSX
   path unchanged.
4. Measure again on 10 asks, including Sam's recorded ones. Ship if the median ready time is under 10 s, fallbacks are
   under 30%, and no rejected spec reaches a preview.

## Reproduce
`harness/` (also on the branch under `spike/`): `code.ts` (texo dev on `base/`, `/api/new`, revise like chat.ts),
`spec.ts` (same `claude -p` flags plus text streaming, parse timings), `pages.ts` (puts each spec on its host page in
Dana's layer: `/trucks?spec=spec-a&at=8.4`), `shots.ts` (Playwright, headless, `--mute-audio`). Raw results:
`runs/*.json`, `runs/*.spec`, `runs/code-files/*.tsx`, `runs/log.jsonl`.
