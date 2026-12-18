# Acme change demo

[Production](https://icm-acme-prod.ikey2244.workers.dev) · [Preview](https://icm-acme-preview.ikey2244.workers.dev)

From this checkout on the Mini run `bun watch.ts`. Keep it running through approval, then Ctrl+C. Start with clean Git status. Use production to request, follow the preview link, and return to the same production browser to approve or discard. Allow one change at a time.

The watcher polls D1 through the production Worker every five seconds. Codex runs read-only on the local ChatGPT login, returning an edit as data. Only simple markup inside the Acme dashboard can change. The watcher checks actual Git paths before each deploy and saves the reviewed HTML under .git until approval. Production uses those bytes without another model call. Each publication creates a folder-only commit.

Rollback with `git revert <publication-commit>`, then `bunx alchemy deploy --stage prod`. Preview stays at its last deployment. Keep .alchemy local state and the icm-acme-* files in ~/Eva/secrets. Deploys use the current Wrangler login. Run `bun test` for guard and transition checks.

Demo only. No user authentication. Anyone with the production URL can submit work and the request ID controls approval. Add Cloudflare Access before wider use. A lost browser ID or interrupted deployment may require manual D1 recovery. Stop the watcher when idle.
