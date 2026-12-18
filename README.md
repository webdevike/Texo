# Acme change demo

[Production](https://icm-acme-prod.ikey2244.workers.dev) · [Preview](https://icm-acme-preview.ikey2244.workers.dev)

From this checkout on the Mini run `bun watch.ts`. Keep it running through approval, then Ctrl+C. Start with clean Git status. Use production to request, follow the preview link, and return to the same production browser to approve or discard. Allow one change at a time.

The watcher polls D1 through the production Worker every five seconds. Codex runs read-only on the local ChatGPT login, returning an edit as data. Only simple markup inside the Acme dashboard can change. The watcher checks actual Git paths before each deploy and saves the reviewed HTML under .git until approval. Production uses those bytes without another model call. Each publication creates a folder-only commit.

Rollback with `git revert <publication-commit>`, then `bunx alchemy deploy --stage prod`. Preview stays at its last deployment. Keep .alchemy local state and the icm-acme-* files in ~/Eva/secrets. Deploys use the current Wrangler login. Run `bun test` for guard and transition checks.

Demo only. No user authentication. Anyone with the production URL can submit work and the request ID controls approval. Add Cloudflare Access before wider use. A lost browser ID or interrupted deployment may require manual D1 recovery. Stop the watcher when idle.

## Claude connector

Production serves Streamable HTTP at `https://icm-acme-prod.ikey2244.workers.dev/mcp`. On the Mini, start the watcher as above. In a second terminal run:

```sh
ACME_MCP_TOKEN="$(cat ~/Eva/secrets/icm-acme-mcp)" claude --strict-mcp-config --mcp-config ./claude.example.json
```

Ask Claude to use Acme to read the context and dashboard, make a change, request a preview, check status and give you both links. Open the review link in production, inspect preview and approve or discard. This path runs no AI on the watcher. Only changes submitted from the original web form use Codex.

Claude.ai on Max: Connectors > + Add > Add custom connector. On Team/Enterprise an owner uses Organization settings > Connectors > Add > Custom > Web. Paste the MCP URL above, Continue, name it Acme Fleet, choose API key and send as Authorization: Bearer. To copy the key on the Mini use `pbcopy < ~/Eva/secrets/icm-acme-mcp`. Paste the raw key without a prefix, Add, then Connect and enable in the chat. A shared key grants all connected users the same Acme access. Replace it with per-user OAuth and protect the review app before wider use. See [Anthropic instructions](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp).

Run `bun mcp-check.ts` against deployed production with a matching local folder. Only the dashboard markup in index.html is writable. CONTEXT.md is read-only. Drafts are stored in D1, and request_preview queues a snapshot. The preview URL is shared across revisions. Check status before opening it. Keep the production review link private, it grants approval for that request.
