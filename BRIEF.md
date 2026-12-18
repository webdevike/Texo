# Brief: ICM + Alchemy "update by asking" demo (super fast, rough)

## Ask (Isaac, 2026-12-18)
Proof of the idea: an app is just an ICM folder (markdown context + HTML pages); Alchemy (alchemy.run, TypeScript infra-as-code) deploys it to Cloudflare; a user asks for a change in the app, an agent edits only the folder, Alchemy redeploys. Rough and fast, prove the loop, nothing polished.

## Build (keep it tiny)
- Repo `work/icm-alchemy-demo/`. One tenant folder `customers/acme/`: `CONTEXT.md` (what the app is: a fleet fuel-savings dashboard; rules the agent must follow), `index.html` (a simple dashboard with fake data: 3 trucks, gallons, price paid vs wholesale, savings), and a small "Ask for a change" box.
- `alchemy.run.ts`: per stage, a Cloudflare Worker serving the folder's static files plus a tiny API, and one store (D1 or KV, whichever is fastest) for change requests. Stages: `preview` and `prod`. Deploy to Isaac's Cloudflare account (the same one forest-rally uses on ikey2244.workers.dev; find how that deploys and reuse its auth; Alchemy needs a Cloudflare API token or wrangler login, check `secrets/` first and don't echo secrets). Free plan only, no paid resources.
- The loop: the request box POSTs the text to the store. A small watcher script on the Mini (`bun watch.ts`, polling every 5 s) picks it up and runs a local coding agent CLI on Isaac's existing subscription (prefer `codex exec` with gpt-6.3-astra, else `claude -p`) restricted to editing files inside `customers/acme/` only, then `alchemy deploy --stage preview`, and writes the preview URL back so the app shows "Preview ready: <url> [Approve]". Approve deploys the same files to `prod`. Rollback = git revert in the folder.
- Guardrail to show: the agent can't touch `alchemy.run.ts` or the API (check the diff paths and refuse otherwise).
- Skip real auth for the demo (note it as the next step: Cloudflare Access or a simple login).

## Acceptance
Run it end to end yourself once: open prod, type "add a column showing savings per truck as a percent", watch the preview URL appear, check the preview has the column and prod doesn't, approve, check prod has it. Record a short H.264 mp4 (<=25 MB, phone-playable: libx264 yuv420p faststart) of that loop from the browser, plus the prod and preview URLs. Leave the watcher NOT running at the end (give the one command to start it). Report time per step (request -> preview -> prod).

## Out of scope
Multi-tenant UI, auth, billing, styling.

## Phase 2 (Isaac approved, after the first loop works): Claude connector
Customers drive changes from their OWN Claude (work Claude Team/Enterprise or Claude Code) instead of our agent, so we pay nothing for AI.
- Add a remote MCP server (Streamable HTTP) on the demo Worker, e.g. `/mcp`, with tools scoped to one tenant folder: `list_files`, `read_file`, `write_file` (only inside `customers/acme/`, refuse anything else), `request_preview` (triggers the same preview deploy the watcher does and returns the preview URL), `status`. No prod deploy tool: prod stays behind the Approve button.
- Auth for the demo: a per-tenant bearer token (or the simplest OAuth the MCP spec allows); note proper OAuth as next step.
- Since the Worker can't run alchemy itself, `request_preview` can write a request the Mini watcher picks up (reuse the same queue), fine for a demo.
- Prove it with Claude Code on the Mini as the client (`claude mcp add --transport http ...`), Isaac's personal plan: ask it "add a savings-per-truck percent column" through the connector, show the preview URL, approve in the app. Record that loop too (H.264 phone mp4). Give Isaac the exact steps to add it in Claude.ai as a custom connector.

## Phase 3 (Isaac, 2026-12-18): Mantine + Current/New toggle
1. **Mantine UI:** rebuild the acme app with Mantine (@mantine/core, @mantine/charts if handy; Tabler icons) instead of hand HTML. Tenant folder holds the page as React using ONLY allowlisted imports (Mantine, Tabler icons, the tenant's own data file); the deploy step builds it (Vite) and refuses any other import. `CONTEXT.md` lists the available Mantine components so the agent composes from them. Dark/light like Mantine defaults; no custom CSS beyond theme.
2. **No more opening a preview link:** after a change request, the app itself shows a floating segmented control **Current | New**. Flipping it swaps the page in place between prod and the preview build (same scroll position), so the difference is instant. Buttons: **Publish** (promotes to prod, toggle disappears) and **Discard**. Keep the change request box.
3. Run it end to end: ask "turn the trucks table into cards with a savings badge and add a savings-over-time chart", flip Current/New, Publish. Record a phone-playable H.264 mp4 (libx264 yuv420p faststart, <=25 MB) of the loop. Report timings. Leave the watcher stopped; give the start command.
4. Keep tenant isolation, the "agent edits only customers/acme/" check and the MCP connector working (update its tools if the file layout changes).
5. **History / rewind (Isaac added):** every Publish is a version (git commit of the tenant folder + its build kept). A History drawer in the app lists versions (time, the request text, who asked). Picking an old one loads it into the same Current/Old toggle to compare, with **Restore** to publish it as a new version (never rewrite history). Show it in the recording.
