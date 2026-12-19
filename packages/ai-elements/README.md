# @texo/ai-elements

Chat and agent UI for Texo apps: the [shadcn/ui AI Elements](https://ui.shadcn.com/docs/ai-elements)
patterns rebuilt on Texo `Base*` components, theme tokens and Tabler icons, so they follow every
Texo preset and pass the Texo quality gate. Message text renders through
[`@texo/markdown`](../markdown/README.md).

```tsx
import { useChat } from '@ai-sdk/react';
import { TexoChat, TexoMessage, TexoMessageParts, TexoPromptInput } from '@texo/ai-elements';

function Assistant() {
  const { messages, sendMessage, status, stop, addToolApprovalResponse } = useChat();
  return (
    <TexoChat
      h={640}
      input={<TexoPromptInput status={status} onStop={stop} onSubmit={({ text }) => sendMessage({ text })} />}
    >
      {messages.map((m, i) => (
        <TexoMessage key={m.id} from={m.role === 'user' ? 'user' : 'assistant'}>
          <TexoMessageParts
            message={m}
            streaming={status === 'streaming' && i === messages.length - 1}
            onToolApproval={addToolApprovalResponse}
          />
        </TexoMessage>
      ))}
    </TexoChat>
  );
}
```

## Patterns

| Pattern | Component | |
|---|---|---|
| Chat | `TexoChat` | The thread: a message scroller with the prompt input docked under it. |
| Message | `TexoMessage`, `TexoMessageGroup` | One turn: the person's bubble, or the agent's reply with actions. |
| Message Scroller | `TexoMessageScroller` | Follows a streaming reply at the end, keeps your place when you scroll up, Scroll to end button. |
| Prompt Input | `TexoPromptInput` | Growing text field, attachments (button or drop), send that turns into stop. |
| Suggestion | `TexoSuggestion` | One-click prompts. |
| Model Selector | `TexoModelSelector` | Model and effort menus. |
| Context | `TexoContext` | Context-window usage ring with a breakdown card. |
| Checkpoint | `TexoCheckpoint` | A point in the thread to restore. |
| Reasoning | `TexoReasoning` | "Thinking" while it streams, "Thought for Ns" after. |
| Tool | `TexoTool` | A tool call from input to output, errors and denials. |
| Confirmation | `TexoConfirmation` | Approve or deny a tool before it runs. |
| Plan | `TexoPlan` | Planned steps and progress. |
| Queue | `TexoQueue` | The agent's todo list, left and done. |
| Task | `TexoTask` | The steps of one task as they happen. |
| Chain of Thought | `TexoChainOfThought` | A summary that expands into the steps taken. |
| Subagent | `TexoSubagent` | A subagent run, its tool calls and result. |
| Activity tree (after Relay) | `TexoActivityTree`, `TexoSpinner` | One run from its parts: a summary line over a tree of steps, live with a dot-grid spinner and timer, folded when done. |
| Sources | `TexoSources` | "Used N sources", one link per source. |
| Inline Citation | `TexoInlineCitation` | A source pill in a sentence that opens on hover. |
| Terminal | `TexoTerminal` | A command and its streaming output. |
| File Tree | `TexoFileTree` | Changed files as a folder tree with status and +/- counts. |
| Stack Trace | `TexoStackTrace` | A failure with parsed frames, framework frames folded. |
| Test Results | `TexoTestResults` | A test run with suites and failures. |

Every agent step has one shape, `TexoTraceStep` inside a `TexoTrace` (shadcn builds its steps on
Trace): an icon, a title in the tense of its `status` (`done`, `running`, `error`, `pending`), an
optional description, and detail that expands.

## AI SDK

`TexoMessageParts` renders a `UIMessage` from `useChat` in order: text as streaming markdown,
reasoning and tool calls as one trace, approvals as confirmations, files as attachments, sources
after the reply. The part types are structural (`TexoUIMessage`, `TexoToolPart`, ...), so a
`UIMessage` from `ai` v5 or later passes straight in and the package does not depend on `ai`. For
custom rendering: `groupTexoMessageParts(message)`, the `is*Part` guards, `getTexoToolName(part)`,
`getTexoToolStatus(part, streaming)` (status and title verb for each tool state) and
`getTexoMessageText(message)`.

Peers: `react`, `@texo/ui`, `@tabler/icons-react`. Every component, its props and examples are in
the Texo agent manifest and the catalog (categories "AI chat" and "AI agent steps", plus a live
streaming demo at `stream.html`).

License notices: [NOTICE.md](NOTICE.md).
