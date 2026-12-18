# Acme change demo

[Production](https://icm-acme-prod.ikey2244.workers.dev) · [Preview](https://icm-acme-preview.ikey2244.workers.dev)

From this checkout on the Mini run `bun watch.ts`. Keep it running through Publish, then Ctrl+C. Start with clean Git status. Allow one change at a time.

## How it works

The tenant folder `customers/acme/` is the app: `CONTEXT.md` (rules and the Mantine components to compose from), `App.tsx` (the page, the only writable file) and `data.ts` (read-only figures). `shell/` is the platform: stage badge, change box, the floating Current | New toggle and History. Every `alchemy deploy` runs `build.ts`: Vite builds the shell and the tenant page into `dist/`, and the build fails when a tenant module imports anything but `@mantine/core`, `@mantine/charts`, `@tabler/icons-react` or `./data`, uses HTML tags, `style`/`className`, browser globals, `ref`, `constructor` or computed property access.

The watcher polls D1 through the production Worker every five seconds. Codex runs read-only on the local ChatGPT login and returns a whole `App.tsx` as data. The watcher checks the actual Git diff is only `customers/acme/App.tsx`, deploys preview, and the production page shows Current | New. Flipping swaps the page in place (prod build vs the preview stage's `/tenant.js`, same scroll position). Publish deploys the same bytes to production and commits the folder with `Request:`, `Requested-by:` and `Build:` trailers. Discard drops it.

## History

Every build is kept in `builds/<id>/` (local, content-addressed) and shipped under `/v/<id>/`. Each Publish adds a D1 version (time, request, who). The History drawer lists them; Compare loads an old build into the same toggle as Current | Old, Restore republishes that version's `App.tsx` as a new commit and version (history is never rewritten). Keep `builds/`, `.alchemy/` and the `icm-acme-*` files in `~/Eva/secrets`; losing `builds/` only drops old Compare views. Manual rollback still works: `git revert <publish-commit>`, then `bunx alchemy deploy --stage prod`. Run `bun test` for guard and transition checks.

Demo only. No user authentication: anyone with the production URL can request, publish and restore; "who" is the channel (web app or Claude connector). Add Cloudflare Access before wider use. The tenant code runs on the production origin; the build scan is a demo guard, real isolation is a sandboxed cross-origin iframe per tenant. Stop the watcher when idle.

## Claude connector

Production serves Streamable HTTP at `https://icm-acme-prod.ikey2244.workers.dev/mcp`. On the Mini, start the watcher as above. In a second terminal run:

```sh
ACME_MCP_TOKEN="$(cat ~/Eva/secrets/icm-acme-mcp)" claude --strict-mcp-config --mcp-config ./claude.example.json
```

Ask Claude to use Acme to read the context and page, make a change, request a preview, check status and give you the review link. The review link opens production with the Current | New toggle; Publish or Discard there. This path runs no AI on the watcher.

Claude.ai on Max: Connectors > + Add > Add custom connector. On Team/Enterprise an owner uses Organization settings > Connectors > Add > Custom > Web. Paste the MCP URL above, Continue, name it Acme Fleet, choose API key and send as Authorization: Bearer. To copy the key on the Mini use `pbcopy < ~/Eva/secrets/icm-acme-mcp`. Paste the raw key without a prefix, Add, then Connect and enable in the chat. A shared key grants all connected users the same Acme access. Replace it with per-user OAuth before wider use. See [Anthropic instructions](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp).

Tools: `list_files`, `read_file` (the three tenant files as published), `write_file` (whole `App.tsx` only; imports checked on write, the full scan runs in the preview build), `request_preview`, `status` (includes any build error). Run `bun mcp-check.ts` against deployed production with a matching local folder.
