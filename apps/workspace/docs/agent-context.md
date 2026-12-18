# Workspace agent context

How the workspace hands context to its agents. Router: `apps/workspace/CONTEXT.md`.

- Context is owned by Texo, not by chat. Shared serializable types live in
  `src/context/agent-context.ts`; `AgentContextProvider` scopes contributions to the
  current route. Preview, Prototype, and Canvas publish their authoritative state
  with `useAgentContextSource`. Do not add route or iframe collectors to chat.
- Consumers use `useAgentContext().current` for live presentation and `capture()`
  at action time when context is attached. Captures detach nested state; messages persist the same snapshot
  that is delivered to the agent. Historical inspectors must use the message
  attachment, never current workspace state.
- A message attachment of `null` means context was deliberately cleared; an absent
  attachment means legacy history. Keep the composer attachment choice per thread.
  Clearing excludes context from future sends, but does not erase earlier conversation context.
- Preserve explicit `ready`, `loading`, and `unavailable` states. A ready `null`
  selection means nothing selected; it does not mean unavailable. Preview source
  paths come from discovered page modules, not guesses based on route IDs.
- Custom controls such as `TexoChatComposer` may have their own composition, but
  inherit global theme primitives. Register reusable custom examples in
  `src/extensions/registry.ts`; do not restyle ordinary inputs to match a special use case.
- Render agent Markdown with the shared `TexoMarkdown` component. It supports GFM
  while inheriting theme primitives; keep raw HTML disabled and preserve safe URL
  filtering rather than rendering agent output with `dangerouslySetInnerHTML`.

