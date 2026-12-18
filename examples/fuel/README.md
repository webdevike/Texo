# Fleet fuel: build your own app by talking to it

[Production](https://texo-fuel-prod.ikey2244.workers.dev) · [Preview](https://texo-fuel-preview.ikey2244.workers.dev) · recording `proof/texo-fuel.mp4` (local)

One shared base app, one layer per user on top. A user asks for a change in the app; Claude edits only that user's layer; the platform builds it, shows Current | New in place, and Publish ships it. Texo (`@texo/ui` from `github:webdevike/Texo#ui-v0.2.1`) is the component library and theme; Alchemy deploys a Worker + D1 on the free Cloudflare plan.

Start the watcher from this checkout on the Mini with a clean Git status: `bun watch.ts`. Stop it with Ctrl+C when idle.

## Layers
- **Base app (devs only):** `config/tables.yaml` defines `trucks`, `invoices`, `wholesale`, the computed `invoices.wholesale` and `invoices.savings = (price_paid - wholesale - fair_margin) * gallons`, the roles and the limits. `bun gen.ts` turns it into `migrations/0002_tables.sql` (tables plus `<table>_view` with the computed fields), `migrations/0003_seed.sql` (2 fleets, 12 trucks, 90 days of invoices and Gulf Coast / New England wholesale diesel) and `config/tables.gen.ts`, which drives the API in `api.ts`: list (100 rows/page cap), get, group-by sums, create, update, delete with zod validation, roles viewer/editor/admin and a per-isolate rate limit. `alchemy.run.ts` deploys it.
- **`base/`:** the default pages (`Overview`, `Invoices`, `Trucks`), `theme.json` and `CONTEXT.md` (domain, API, allowed imports, theme keys). It changes only by a dev commit or Promote.
- **`users/<id>/`:** a file here replaces the same file in `base/` for that user: any page, `theme.json` (a Texo preset plus overrides such as `colorScheme`, `primaryColor`, `defaultRadius`, `scale`), `CONTEXT.md` notes. `build.ts` builds one module per user (`/u/<id>.js`) from base plus overrides.
- Users: a demo picker with Dana (fleet owner, admin) and Sam (dispatcher, editor). `users.ts` holds them; the browser sends `X-User`.

## Loop
The ask box writes a request to D1. The watcher polls every 5 s, runs `claude -p` with no tools and no MCP in an empty temp dir (Isaac's plan, default model) and gets the changed files back as JSON. Only that user's layer files can be returned. The Git diff must stay inside `users/<id>/`, and the build allows only `@mantine/*` (core, hooks, charts, dates, notifications, modals, spotlight, dropzone, carousel, form), `@texo/ui`, `@tabler/icons-react` and `@fuel/api`. It also rejects browser globals, `fetch`, `eval`, `constructor`, `dangerouslySetInnerHTML`, `<script>`/`<iframe>` and `import()`. The preview stage deploys and the app shows Current | New. Publish deploys the same bytes to prod and commits the layer with `Request:`, `Requested-by:` and `Build:` trailers. Discard drops the change.

History lists the user's layer versions and the team default. Compare loads an old build into Current | Old, and Restore republishes that layer as of that commit as a new version. Admins get **Team default**, which copies a user's page into `base/` as a new version. Only one change runs at a time across all users.

## Proof (2026-12-18, one watcher, production)
| Step | Request to New | Publish to live |
|---|---|---|
| Dana: "put total overpaid at the top and a chart of savings per supplier" | 36.7 s | 16.3 s |
| Sam (Invoices): "only show my trucks' invoices from the last 2 weeks" | 42.1 s | 13.7 s |
| Dana promotes Sam's Invoices to the team default | | 12.6 s |
| Dana restores her initial version | | 21.2 s |
| Sam: date range picker + invoice modal with a price vs wholesale chart | 89.0 s | 14.9 s |
| Dana: "dark, grape primary, extra round corners, bigger font" (theme only) | 14.9 s | 13.6 s |

The first run covered the four acceptance steps. Before the second run, Sam and Dana were restored through the same Restore API, and the run covered the full Mantine and theme steps. `proof/texo-fuel.mp4` has both runs (H.264 High, yuv420p, faststart, 720x1200, 3:02, 2.9 MB). Waits are compressed to about 2 s each. Checks: `bun run check` (tsc) and `bun test` (transitions, layer paths, import allowlist, AST scan).

## Known gaps
- No real auth: anyone can pick any user. Roles come from the picker. Next step is Cloudflare Access or per-user OAuth.
- The build scan is a demo guard. Layer code runs on the production origin. Real isolation needs a sandboxed cross-origin iframe per user.
- Promote copies the page as written. Sam's Invoices filters by `useMe()`, so after promotion Dana sees "0 trucks dispatched by Dana".
- The rate limit is per Worker isolate, so it is not global. Use the Workers Rate Limiting binding for a real limit.
- One global change lock. A second user's Ask returns "Another change is in progress" until the first finishes.
- The MCP connector from `icm-alchemy-demo` was not carried over.
- Layer themes set the page's `:root` variables, so the shell chrome takes the user's theme too.
