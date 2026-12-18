import { IconFileText, IconSearch, IconTerminal } from '@tabler/icons-react';
import {
  TexoMessage,
  TexoMessageParts,
  TexoTrace,
  TexoTraceStep,
  type TexoUIMessage,
} from '@texo/ai-elements';
import { TexoCodeBlock, TexoStreamingMarkdown } from '@texo/markdown';

import { defineDocs } from './define';

const auditReply = `### Invoice audit, week of Dec 8

Overbilled **$412.60** on 9 of 61 orders, down from $588.10 the week before.

- **Acme Supply** on West charged $0.48 over list price on 5 orders.
- ACC-03 was invoiced twice on Dec 11; the second invoice was 38 units.

| Supplier | Orders | Overbilled |
| :--- | ---: | ---: |
| Acme Supply | 5 | $301.20 |
| Northwind Traders | 3 | $88.40 |

See the [billing policy](https://example.com/policies/billing) for the limits.`;

const streamedSoFar =
  'The **three accounts** with the highest spend are ACC-11, ACC-03 and';

const overspendQuery = `select supplier, sum(amount - units * list_price) as overbilled
from orders
where ordered_on >= '2026-12-08'
group by supplier
order by overbilled desc;`;

const assistantReply: TexoUIMessage = {
  id: 'reply-1',
  role: 'assistant',
  parts: [
    {
      type: 'reasoning',
      text: 'Compare November spend per supplier with the contract price.',
      state: 'done',
    },
    {
      type: 'tool-searchOrders',
      toolCallId: 'call-1',
      state: 'output-available',
      input: { month: '2026-11' },
      output: { orders: 214 },
    },
    {
      type: 'text',
      text: 'Acme Supply billed **$0.48 over list price** on 5 orders. The rest matched the contract.',
      state: 'done',
    },
    {
      type: 'source-url',
      sourceId: 'contract',
      url: 'https://example.com/contracts/acme-supply',
      title: 'Acme Supply supply contract',
    },
  ],
};

export default defineDocs([
  {
    name: 'TexoMessageParts',
    category: 'AI chat',
    summary:
      'Renders an AI SDK message (useChat parts) with the AI elements: text, reasoning, tool calls, approvals, files and sources, in order.',
    do: [
      'Pass each `useChat` message as `message` and `streaming` for the last one while `status === "streaming"`.',
      'Pass `addToolApprovalResponse` as `onToolApproval`; use `renderTool` for tools with their own UI.',
      'Put it inside `TexoMessage from="assistant"` as children.',
    ],
    examples: {
      'Agent reply': () => (
        <TexoMessage from="assistant">
          <TexoMessageParts message={assistantReply} />
        </TexoMessage>
      ),
    },
  },
  {
    name: 'TexoStreamingMarkdown',
    category: 'AI chat',
    summary:
      'Markdown written by a model (replies, summaries, reports) in theme typography, safe to render while it streams: half-written markdown never shows broken and only the changing block re-renders.',
    do: [
      'Pass the whole text so far as `children` on every update and set `streaming` until the reply ends.',
      'Use it for every assistant text part; raw HTML is dropped and unsafe links and images are removed.',
      'Limit links with `allowedLinkPrefixes` (and `defaultOrigin`) when replies may only point inside the app.',
    ],
    dont: [
      'Do not use it for page structure; compose components and keep markdown for prose.',
      'Do not set `streaming` on finished messages: it completes markers the text left open on purpose.',
    ],
    examples: {
      Reply: () => <TexoStreamingMarkdown>{auditReply}</TexoStreamingMarkdown>,
      'Mid-stream': () => (
        <TexoStreamingMarkdown streaming>{streamedSoFar}</TexoStreamingMarkdown>
      ),
    },
  },
  {
    name: 'TexoCodeBlock',
    category: 'AI chat',
    summary:
      'A code block with its language and a copy button, for code in replies, tool input and output and command results.',
    do: [
      'Set `language` so the header names it.',
      'Turn on `highlight` only where color helps; it loads the highlighter on first use.',
    ],
    examples: {
      Query: () => <TexoCodeBlock language="sql" code={overspendQuery} />,
    },
  },
  {
    name: 'TexoTrace',
    category: 'AI agent steps',
    summary:
      'The steps an agent took in one turn as a column of one-line steps, for showing its work under a reply.',
    do: [
      'Put one `TexoTraceStep` (or a step pattern such as `TexoTool` or `TexoReasoning`) per step, in the order they happened.',
      'Write titles in the tense of the status: "Ran", "Running", "Failed to run", "Run".',
    ],
    dont: [
      'Do not wrap steps in cards; a trace is plain lines under the reply.',
    ],
    examples: {
      'Agent turn': () => (
        <TexoTrace>
          <TexoTraceStep
            icon={<IconSearch size={16} />}
            title="Searched orders for Dec 8 to Dec 14"
            description="61 results"
          />
          <TexoTraceStep
            icon={<IconFileText size={16} />}
            title="Read the Acme Supply contract"
          />
          <TexoTraceStep
            icon={<IconTerminal size={16} />}
            title="Running the overspend report"
            status="running"
          />
        </TexoTrace>
      ),
    },
  },
  {
    name: 'TexoTraceStep',
    category: 'AI agent steps',
    summary:
      'One step an agent took (icon, title, optional description and detail that expands), the shape every agent step shares.',
    do: [
      'Set `status`: `running` while it works (the icon becomes a spinner), `error` when it failed, `pending` before it starts.',
      'Put output or nested steps in `children` so the line expands; pass `open ?? running` to open it while it streams.',
      'Put a duration or count in `description`.',
    ],
    examples: {
      Statuses: () => (
        <TexoTrace>
          <TexoTraceStep
            icon={<IconTerminal size={16} />}
            title="Ran pnpm install"
            description="12s"
          />
          <TexoTraceStep
            icon={<IconTerminal size={16} />}
            title="Running pnpm build"
            status="running"
          />
          <TexoTraceStep
            icon={<IconTerminal size={16} />}
            title="Failed to run pnpm lint"
            status="error"
          />
          <TexoTraceStep
            icon={<IconTerminal size={16} />}
            title="Run pnpm test"
            status="pending"
          />
        </TexoTrace>
      ),
      'With output': () => (
        <TexoTrace>
          <TexoTraceStep
            icon={<IconTerminal size={16} />}
            title="Ran node --version"
            defaultOpen
          >
            <TexoCodeBlock language="text" code="v24.18.0" />
          </TexoTraceStep>
        </TexoTrace>
      ),
    },
  },
]);
