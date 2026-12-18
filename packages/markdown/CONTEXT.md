# @texo/markdown

Streaming-safe markdown for model output: repairs half-written markdown while it streams, sanitizes it (GitHub schema, URL prefixes) and renders it with `Base*` components, re-parsing only the last block. `TexoStreamingMarkdown` and `TexoCodeBlock`. Props and sizes: `README.md`.

## Entry points
- `src/index.ts`: the public API.
- `src/texo-streaming-markdown.tsx`: the component; `src/blocks.ts` splits and caches top-level blocks.
- `src/repair.ts`: completes half-written markdown (remend plus Texo handlers); `src/harden.ts`: link and image prefixes.
- `src/components.tsx`: markdown elements mapped to `Base*`; `src/code-block.tsx`: `TexoCodeBlock`.
- `scripts/bundle-size.mts`: `pnpm --filter @texo/markdown size`.

## Rules
- Draw only with `@texo/ui` and theme tokens; `src/guardrails.test.ts` runs the Texo color and size rules on the source.
- Raw HTML stays dropped and the tree sanitized; a new construct needs a repair test in `src/repair.test.ts`.
- A new or changed export needs docs in `packages/manifest/docs/`; regenerate the manifest.

## Never
- Import `@mantine/*`, `apps/` or `examples/`.

## Checks
`pnpm --filter @texo/markdown typecheck`, `pnpm --filter @texo/markdown test`, `pnpm --filter @texo/markdown build`.
