# Brief: Texo + ICM + Alchemy MVP, "build your own app by talking to it" (fleet fuel example)

## Ask (Isaac, 2026-12-18)
An MVP of the idea we explored: one shared base app; each user gets their own ICM folder layered on top that an AI edits when they ask; Texo is the component library and theme; Alchemy is the infrastructure. Example domain: the fleet fuel-audit idea (fuel invoices vs daily wholesale price, savings per truck). Fast and rough, prove it.

## Reuse
- `work/icm-alchemy-demo/` (read BRIEF.md + HANDOFF.md): Alchemy stages, the watcher that runs an agent to edit a folder, Current/New toggle + Publish/Discard, History/restore, MCP connector. Reuse its pieces; don't rebuild them from scratch.
- Texo: github webdevike/Texo (public). `@texo/ui` = Mantine 9.6 with `Base*`/`Texo*` composites, published as git tags on orphan branch `ui-release` (`node tools/release-ui.mts`); `texo.json` config; theme file. Clone into this folder per workflows/worktrees.md (work/ only). Use the latest ui-release tag as a dependency.
- `work/goodops-alchemy-local/` shows how Isaac already wires Alchemy + Texo in a real app; copy its conventions.

## MVP shape (config driven)
1. **Base app (Alchemy side, only devs change):** `alchemy.run.ts` defines a Worker + D1 + the API generated from `config/tables.yaml`: `trucks` (name, fuel type, tank), `invoices` (truck, date, gallons, price paid, supplier), `wholesale` (date, region, price/gal). Computed field `savings = (price_paid - wholesale - fair_margin) * gallons`. Generated CRUD endpoints with validation, row caps (100/page), per-role permissions (viewer, editor, admin), rate limit. Seed realistic fake data: 2 fleets, 12 trucks, 90 days of invoices, EIA-style wholesale diesel prices.
2. **ICM layer:** `base/` folder = the default pages (Overview: total overpaid, savings by truck chart, worst suppliers; Invoices table; Trucks) composed ONLY from `@texo/ui` components, plus `CONTEXT.md` describing the domain, the allowed components and the API. Per user: `users/<id>/` overrides (pages + CONTEXT notes) layered over `base/`.
3. **Two demo users** (simple login picker is fine for the MVP: "Dana (fleet owner)", "Sam (dispatcher)"), each sees the base app plus their layer.
4. **Ask box** in the app: the request goes to the agent (Claude, `claude -p` on Isaac's personal plan, per Isaac's model rule) which may edit only `users/<current user>/` (enforce by diff paths) and only use allowlisted imports (`@texo/ui`, icons, the generated API client). Build fails otherwise.
5. **Current/New toggle**, Publish/Discard, History/restore per user (reuse).
6. **Promote:** an admin action "make Sam's layout the team default" copies a user's page into `base/` (as a new version).

## Acceptance (run it yourself, then record)
- As Dana: "put total overpaid at the top and a chart of savings per supplier" -> toggle -> Publish. As Sam: "only show my trucks' invoices from the last 2 weeks" -> Publish. Show Dana's and Sam's apps differ while data/API are shared. Promote Sam's page. Restore an old version.
- Record one phone-playable H.264 mp4 (libx264 yuv420p faststart, <=25 MB) of that flow; prod URL; timings.
- Typecheck/build pass. Leave the watcher stopped (give the start command). Free Cloudflare plan only. Don't touch Texo's main branch (read only) or any GoodOps repo.

## Out of scope
Real auth, real fuel data, billing, security hardening (Isaac deferred it), multi-org.

## Update (Isaac): full Mantine, any look
The ICM layer may use the FULL Mantine suite, not a narrow subset: @mantine/core, @mantine/dates (date pickers, ranges), @mantine/charts (all charts), @mantine/notifications, @mantine/modals, @mantine/spotlight, @mantine/dropzone, @mantine/carousel, @mantine/form, @mantine/hooks, plus Texo composites and Tabler icons. Users can make it look however they want: theme (colors, fonts, radius, dark/light, density) is editable per user through the Texo theme config, and layout is free. The allowlist is "Mantine + Texo + icons + the generated API client", nothing else (no raw fetch to other hosts, no dangerouslySetInnerHTML, no script tags). Show off a few in the demo: a date-range picker filtering invoices, a chart, a modal.
