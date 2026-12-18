# @texo/ai-elements

Chat and agent UI for Texo apps: the shadcn/ui AI Elements patterns (chat, message scroller, prompt input, reasoning, tool calls, plans, sources, terminal...) rebuilt on `Base*` components and theme tokens, plus `TexoMessageParts` for AI SDK `UIMessage`s. Message text renders through `@texo/markdown`. Pattern table and the AI SDK adapter: `README.md`.

## Entry points
- `src/index.ts`: the public API.
- `src/chat/`: thread, messages, scroller (`scroll-follow.ts`), prompt input, model selector, context ring.
- `src/steps/`: every agent step is a `TexoTraceStep` inside a `TexoTrace` (`src/trace.tsx`).
- `src/references/`: sources, citations, terminal, file tree, stack trace, test results.
- `src/ui-message.ts`, `src/message-parts.tsx`: structural `UIMessage` types and the part renderer.

## Rules
- Draw only with `@texo/ui` and theme tokens; `src/guardrails.test.ts` runs the Texo color and size rules on the source.
- A new or changed export needs docs in `packages/manifest/docs/ai-*.docs.tsx`; regenerate the manifest.
- No dependency on `ai`: the message types stay structural.

## Never
- Import `@mantine/*`, `apps/` or `examples/`.

## Checks
`pnpm --filter @texo/ai-elements typecheck`, `pnpm --filter @texo/ai-elements test`, `pnpm --filter @texo/ai-elements build`.
