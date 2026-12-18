# @texo/platform

The engine behind Texo managed apps: one shared base app, one layer per user on top. A user asks for a change in the app; Claude edits only that user's layer; the platform builds it, shows Current | New in place, and Publish ships it. Texo (`@texo/ui`, `@texo/tokens`) is the component library and theme; Alchemy deploys a Worker + D1 on the free Cloudflare plan.

An app is a folder with `texo.app.ts` (its `TexoAppConfig`), `config/tables.yaml`, an optional `seed.ts`, `base/` and `users/<id>/`. Every platform command runs with cwd = the app; `examples/fuel` wires them as package scripts:

```sh
bun ../../apps/platform/src/cli.ts gen      # config/tables.yaml -> migrations/, config/tables.gen.ts, api.gen.ts, worker.gen.ts
bun ../../apps/platform/src/cli.ts build    # shell + one layer module per user into dist/, layer guard active
bun ../../apps/platform/src/cli.ts watch    # the change loop against production (Mini only, clean checkout)
bun ../../apps/platform/src/cli.ts deploy --stage preview|prod
```

## Pieces (`src/`)
- `app.ts`: `TexoAppConfig` (name, title, workers.dev subdomain, secrets prefix, the `apiModule` import name, users) and `TexoUser` (`name`, `title`, `role`, `scope`, `scopeLabel`).
- `gen.ts`: from `config/tables.yaml` (tables of `text|number|date|enum|ref` fields, `computed` SQL fields, `constants`, roles, limits) writes `migrations/0001_platform.sql` (changes, versions), `0002_tables.sql` (tables plus `<table>_view` with computed fields), `0003_seed.sql` (the app's `seed.ts` default export), `config/tables.gen.ts` (read by the Worker) and `api.gen.ts` (row types, constants camelCased, and the client bound to them; pages import it as `apiModule`).
- `api.ts`: the table API. List (page cap), get, group-by sums, create, update, delete with zod validation, per-role permissions and a per-isolate rate limit.
- `client.ts`: `useRows`, `useRow`, `useSum`, `fetchRows`, `fetchRow`, `fetchSum`, `useMe`, `createRow`, `updateRow`, `deleteRow`, cached per URL so flipping Current | New re-renders instantly, plus the page routing API from `router.tsx` (`Link`, `useParams`, `useNavigate`, `href`); `api.gen.ts` re-exports all of it.
- `pages.ts`: the `pages.json` page manifest (parse, validate, merge a user's over base's), route matching and `href` filling. `router.tsx`: the `Router` the shell hands each layer and the page-facing hooks.
- `worker.ts`: static assets plus the changes/versions API shared by the shell and the watcher. `change.machine.ts` is the change lifecycle (XState).
- `build.ts` + `guard.ts`: the layer build and its guard (below). `shell/`: the platform chrome (sign-in picker, the Ask AI panel, Current | New/Old, History, Team default) and `layer.tsx`, which mounts a user's pages and chat page under `<TexoThemeProvider tokens={{...base, ...user}}>`.
- `assistant.ts`: the Ask AI chat contract (`AssistantProps`, re-exported by `api.gen.ts`) and the steps and replies the shell derives from a change's state.
- `layer-guide.md`: what the agent reads first for every app (layers, pages and URLs, the data client, "mine", imports, theme tokens, the Ask AI chat contract, forbidden code); the app's `base/CONTEXT.md` follows with its domain.
- `watch.ts`: the `claude -p` loop. `alchemy.run.ts` + `deploy.ts`: the Alchemy program and secrets. `testing.ts`: an in-memory D1 shim over `bun:sqlite` for tests.

## Layers
- **Base app (devs only):** `config/tables.yaml`, the generated API and `alchemy.run.ts`.
- **`base/`:** the default pages, `pages.json`, `theme.json` and `CONTEXT.md` (the app's domain and tables). It changes only by a dev commit or Promote.
- **`users/<id>/`:** a file here replaces the same file in `base/` for that user: any page, `Assistant.tsx`, `theme.json`, `CONTEXT.md` notes; its `pages.json` is merged over base's. The build makes one module per user (`/u/<id>.js`) from base plus overrides.
- **Pages have URLs.** A layer's `pages.json` lists its pages: `[{"path": "/orders/:id", "file": "OrderDetail", "title": "Order", "nav": false}]`. Paths are `/` plus up to 4 lowercase segments or `:params`, starting with a fixed word other than `api`, `u`, `v`, `assets`; files are `[A-Z][A-Za-z0-9]*` (`.tsx` in the layer or base); at most 24 pages, one at least in the nav. A user's entry with the same `file` replaces base's, `{"file": "X", "remove": true}` hides a base page, any other entry adds a page after the team's. The guard and the build accept only the page files the merged manifest names (plus `Assistant.tsx`, `pages.json`, `theme.json`, `CONTEXT.md`) and run the same checks on each.
- **Routing.** The shell owns the URL (History API) and passes a `Router` to the layer on screen; the layer renders the page whose route matches, with `/` opening the first nav page and an unknown path a "Page not found". Back/forward, reload and shared links work: the Worker answers any extension-less GET it has no file for with the shell. Pages get `useParams`, `Link`, `useNavigate` and `href` from the app's API module. Current | New keeps the URL, so a route only the new version has shows in New and "Page not found" in Current.
- **App frame.** The shell draws the same frame around every app: a sidebar (app name, the layer's nav pages with their `icon` from `pages.json`, the account menu with light/dark, Team default and switch user; ⌘B collapses it to icons, under 48em it is a drawer), a top bar (breadcrumbs from the route, where a detail page names its record with `usePageTitle`; search; History; Ask AI) and the page on an inset bordered surface that scrolls on its own. ⌘K opens a palette (Mantine Spotlight) over pages, actions and records: `search` in `texo.app.ts` lists the tables it finds rows in (the viewer's scope) and the detail page each opens. The frame takes its theme from the layer on screen (`tokens` of `/u/<id>.js`), so a user's theme styles the chrome too; the light/dark choice is the viewer's (localStorage) and the layer follows it. One toast container serves shell and pages.
- **Themes are Texo tokens** (`{"preset":"calm","colorScheme":"dark","primaryColor":"cyan"}`); layers merge `{...base, ...user}`. The guard validates each theme file with `parseTokens` from `@texo/tokens` and refuses raw values with its messages.

## Ask AI
The top bar's Ask AI button (⌘J) opens a side panel beside the page: the page column shrinks and stays usable, the edge drags between 320 and 640 px (kept in localStorage), the close button or Esc closes it, and under 900 px it is a drawer over the page. The shell owns that frame and the conversation (per user, in localStorage); the chat inside is the app's `Assistant.tsx`, a layer page like the others, so a user can ask for a different chat ("make my assistant compact") and gets their own `users/<id>/Assistant.tsx`. It takes `AssistantProps` (`assistant.ts`): `messages` (each ask and a reply with the change's steps), `job`, `suggestions`, `send`, `publish`, `discard`; `publish` and `discard` are the compare bar's Publish and Discard. The chat follows Current | New, so a preview of a new chat shows in the panel. When the layer's chat cannot load, comes from a build without one, or throws while rendering, the panel shows `base/Assistant.tsx`, which the shell bundles, so nobody is locked out of asking. The app's `base/CONTEXT.md` documents the contract for the agent.

All CSS is one stylesheet. Each layer module exports its build's stylesheet URL (`styles`); the shell turns it on while that build is on screen, so a preview or kept build that uses components the current build does not is styled.

## Loop
The Ask AI chat writes a request to D1. The watcher polls every 5 s, runs `claude -p` with no tools and no MCP in an empty temp dir (Isaac's plan, default model) and gets the changed files back as JSON. Only that user's layer files can be returned. The Git diff must stay inside `users/<id>/`, and the build allows only `@mantine/*` (core, hooks, charts, dates, notifications, modals, spotlight, dropzone, carousel, form), `@texo/ui`, `@texo/ai-elements`, `@texo/markdown`, `@tabler/icons-react` and the app's `apiModule`. It also rejects browser globals, `fetch`, `eval`, `constructor`, `dangerouslySetInnerHTML`, `<script>`/`<iframe>` and `import()`. The preview stage deploys and the app shows Current | New. Publish deploys the same bytes to prod and commits the layer with `Request:`, `Requested-by:` and `Build:` trailers. Discard drops the change.

History lists the user's layer versions and the team default. Compare loads an old build into Current | Old, and Restore republishes that layer as of that commit as a new version. Only one change runs at a time across all users.

## Viewer scope and Promote
Each user in the app config has a `scope` (e.g. a rep `{orders: {rep: 'Sam'}}`, the owner `{}` = everything) and a `scopeLabel` ("orders you handle"). A query with `mine: true` (`mine=1`) gets the requesting user's scope, on the table and through `ref` fields to a scoped table (invoices of the rep's orders), for lists and sums. A read by id (`useRow`, `GET /api/t/<table>/<id>`) always applies the scope and answers 404 outside it, and a page on a route with parameters may read lists and sums only with `{mine: true}` (`checkScoped`, enforced by the build and the watcher), so a detail URL never shows a row outside the viewer's scope. `useMe()` returns `{id, name, title, role, scopeLabel}`; pages say "mine" with `{mine: true}` and describe it with `me.scopeLabel`, never with a name.

Admins get **Team default**, which makes a user's page the default in `base/`: its file and, for a page new to the team (or one whose path or title the user changed), its `pages.json` entry. The page must be viewer-neutral (`checkViewerNeutral`: no data query filtered on a value from `useMe()` or on a user's name or id, no author name in the page). A neutral page is copied as written (`accept`: the admin's click is the approval). Any other page goes to Claude with a fixed instruction to rewrite it with `{mine: true}` and `me.scopeLabel`; the rewrite must pass `checkViewerNeutral` and `checkSource`, then goes through preview, so the admin sees Current | New before it becomes the team default.

## Checks
`pnpm --filter @texo/platform typecheck` and `pnpm --filter @texo/platform test` (bun test: change transitions, page manifests and route matching, layer paths from the manifest, import allowlist, AST scan, theme tokens, the scoped-detail and viewer-neutral checks, scope SQL). App-level tests live with the app (`examples/fuel/tests`).

## Known gaps
- No real auth: anyone can pick any user. Roles come from the picker. Next step is Cloudflare Access or per-user OAuth. Scope is a view, not a permission: without `mine` every user reads all rows on a page without URL parameters, and writes by id (`updateRow`, `deleteRow`) follow the role, not the scope.
- The build scan is a demo guard. Layer code runs on the production origin. Real isolation needs a sandboxed cross-origin iframe per user.
- The rate limit is per Worker isolate, so it is not global. Use the Workers Rate Limiting binding for a real limit.
- One global change lock. A second user's Ask returns "Another change is in progress" until the first finishes.
- Layer themes set the page's `:root` variables, so the shell chrome takes the user's theme too.
- The MCP connector lived in the predecessor platform (`icm-alchemy-demo:apps/platform/mcp.ts`, see its git log) and was not carried over.
