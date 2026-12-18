# @texo/workspace

The Texo design workspace (`:4200`): frames a consumer app, edits its theme tokens, takes Prototype requests, hosts the canvas and the agent chat threads. Chat threads run an agent with cwd = this folder: when Isaac asks for a page, it is written here and shows up live through Vite.

## Entry points
- `src/main.tsx`, `src/app/`: the workspace UI (pages, Prototype, token editor, canvas, chat panel).
- `preview/`: the consumer app the workspace frames (its own Vite server); designed pages live in `preview/src/pages/`.
- `tools/texo.mts`: `pnpm texo dev`; `tools/*-plugin.ts`: the dev-server plugins (project files, chat threads, preview).
- `src/context/`: the agent context Preview, Prototype and Canvas publish.

## Read before
- Designing or changing a page: `docs/designing-pages.md`.
- Touching chat, agent context or Markdown rendering: `docs/agent-context.md`.
- Feature notes: `docs/pages-prototype.md`, `docs/canvas-stage-1.md`, `docs/canvas-annotations.md`.

## Rules
- Pages use only `@texo/ui` and `@tabler/icons-react`: no `@mantine/*` imports, no new dependencies.
- Prototype requests are in `project/prototype.json`; a request is done only when the page behaves that way.

## Never
- Start another dev server (the one on 4200 is running), run the production build or repo-wide formatters, or run git commands unless asked.

## Checks
`pnpm --filter @texo/workspace typecheck` (no baseline diagnostics: any error is yours), `pnpm --filter @texo/workspace test`. Isaac sees a page at `http://localhost:4200/pages/<id>` once it compiles.
