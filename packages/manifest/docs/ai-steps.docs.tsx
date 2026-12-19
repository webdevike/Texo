import {
  IconCalculator,
  IconDatabaseSearch,
  IconFileText,
  IconMail,
  IconReportMoney,
  IconSearch,
  IconWorldSearch,
} from '@tabler/icons-react';
import {
  TexoActivityTree,
  TexoChainOfThought,
  TexoConfirmation,
  TexoPlan,
  TexoQueue,
  TexoReasoning,
  TexoSpinner,
  TexoSubagent,
  TexoTask,
  TexoTool,
  TexoTrace,
  type TexoChainOfThoughtStep,
  type TexoPlanStep,
  type TexoQueueItem,
  type TexoTaskItem,
  type TexoToolPart,
  type TexoUIMessageAnyPart,
} from '@texo/ai-elements';
import { BaseGroup, BaseStack, BaseText } from '@texo/ui';
import { useState } from 'react';

import { defineDocs } from './define';

const thinkingSoFar = `The audit covers **Dec 8 to Dec 14**. Acme Supply's West warehouse priced SKU-114 at $4.39 while the list price was $3.91, so the`;

const finishedThinking = `Compared all 61 orders to the list price for the same day.

- 9 orders were over the $0.25 markup the contract allows.
- 5 of those are Acme Supply in the West region, so the supplier is the pattern, not the reps.
- ACC-03 was invoiced twice on Dec 11; the second invoice (38 units) is over the credit limit headroom.`;

const reportPart: TexoToolPart = {
  type: 'tool-runOverspendReport',
  toolCallId: 'call_report',
  state: 'output-available',
  input: { from: '2026-12-08', to: '2026-12-14', markupLimit: 0.25 },
  output: {
    orders: 61,
    overLimit: 9,
    overbilled: 412.6,
    topSupplier: 'Acme Supply',
  },
};

const auditPlan: TexoPlanStep[] = [
  {
    id: 'pull',
    title: 'Pull orders for Dec 8 to Dec 14',
    status: 'done',
    description: '61 orders across 15 accounts and 4 suppliers.',
  },
  { id: 'prices', title: 'Match each order to the list price', status: 'done' },
  { id: 'report', title: 'Run the overspend report', status: 'running' },
  {
    id: 'doubles',
    title: 'Flag duplicate invoices on the same day',
    status: 'pending',
  },
  { id: 'email', title: 'Draft the supplier emails', status: 'pending' },
];

const failedPlan: TexoPlanStep[] = [
  { id: 'pull', title: 'Pull orders for Nov 2026', status: 'done' },
  {
    id: 'prices',
    title: 'Match each order to the list price',
    status: 'error',
    description: 'The price feed returned no prices for Nov 27 (Thanksgiving).',
  },
  { id: 'report', title: 'Run the overspend report', status: 'pending' },
];

const auditTodos: TexoQueueItem[] = [
  {
    id: 'acme-supply',
    title: 'Email Acme Supply about the West region markup',
    status: 'running',
  },
  {
    id: 'acc03',
    title: "Flag ACC-03's duplicate invoice on Dec 11",
    status: 'pending',
    description:
      'The second invoice was 38 units, over the credit limit headroom.',
  },
  {
    id: 'cards',
    title: 'Lock credit lines for unassigned accounts',
    status: 'pending',
  },
  { id: 'pull', title: 'Pull orders for Dec 8 to Dec 14', status: 'done' },
  { id: 'report', title: 'Run the overspend report', status: 'done' },
];

const invoiceSteps: TexoTaskItem[] = [
  {
    id: 'search',
    title: 'Searched invoices for Acme Supply',
    icon: <IconSearch size={16} />,
    description: '4 results',
  },
  {
    id: 'contract',
    title: 'Read',
    file: 'acme-supply-contract-2026.pdf',
    icon: <IconFileText size={16} />,
  },
  {
    id: 'compare',
    title: 'Comparing invoice lines to orders',
    icon: <IconCalculator size={16} />,
    status: 'running',
  },
];

const priceSteps: TexoChainOfThoughtStep[] = [
  {
    id: 'orders',
    title: 'Searched orders for Dec 8 to Dec 14',
    icon: <IconDatabaseSearch size={16} />,
    description: '61 results',
  },
  {
    id: 'web',
    title: 'Searched the web for list price price indexes',
    icon: <IconWorldSearch size={16} />,
    defaultOpen: true,
    results: [
      {
        url: 'https://www.example.com/market/pricing',
        title: 'Wholesale Price Update',
      },
      { url: 'https://www.example.org/pricing/spot/', title: 'Spot prices' },
      { url: 'https://www.example.net/markets', title: 'Distribution markets' },
    ],
  },
  {
    id: 'contract',
    title: 'Read the Acme Supply markup clause',
    icon: <IconFileText size={16} />,
    detail: 'Markup over the OPIS rack is capped at $0.25 per unit.',
  },
];

/** A data question's run: a thought, one query done and one still running. */
const questionRun: TexoUIMessageAnyPart[] = [
  {
    type: 'reasoning',
    state: 'done',
    text: 'They want the suppliers who billed over the contract price this month, so I need order totals by supplier for Dec 1 to Dec 14.',
  },
  {
    type: 'tool-query',
    toolCallId: 'orders',
    state: 'output-available',
    title: 'orders: totals by supplier, Dec 1 to Dec 14',
    input: {
      table: 'orders',
      kind: 'sum',
      by: ['supplier'],
      filters: { date_from: '2026-12-01', date_to: '2026-12-14' },
    },
    output: '4 rows',
  },
  {
    type: 'tool-query',
    toolCallId: 'invoices',
    state: 'input-available',
    title: 'invoices: Acme Supply, Dec 1 to Dec 14',
    input: { table: 'invoices', filters: { supplier: 'Acme Supply' } },
  },
];

/** A page change's run: the spec it wrote and the checks it passed. */
const changeRun: TexoUIMessageAnyPart[] = [
  {
    type: 'reasoning',
    state: 'done',
    text: 'A bar chart of overdue amount per supplier fits under the Overview totals; the invoices table has the due dates.',
  },
  {
    type: 'tool-spec',
    toolCallId: 'spec',
    state: 'output-available',
    title: 'the Overview page spec',
    input:
      'chart = BarChart(invoices, x: "supplier", y: "overdue")\nroot = Section("Overdue by supplier", [chart])',
    output: '2 lines',
  },
  {
    type: 'tool-check',
    toolCallId: 'spec-gate',
    state: 'output-available',
    title: 'the page spec',
    output: 'Passed',
  },
  {
    type: 'tool-build',
    toolCallId: 'preview',
    state: 'output-available',
    title: 'the preview',
    output: 'Ready',
  },
];

/** A run whose check failed, with the failing message. */
const failedRun: TexoUIMessageAnyPart[] = [
  {
    type: 'tool-write',
    toolCallId: 'page',
    state: 'output-available',
    title: 'the Suppliers page',
    input:
      'export default function Suppliers() {\n  return <BaseStack gap={4}>...</BaseStack>;\n}',
    output: '3 lines',
  },
  {
    type: 'tool-check',
    toolCallId: 'guardrails',
    state: 'output-error',
    title: 'the guardrails',
    errorText:
      'Suppliers.tsx:2 texo/no-raw-px: gap={4} is a raw size. Use a spacing token (xs, sm, md).',
  },
];

const supplierFindings = `**Acme Supply** billed $0.48 over rack on 5 orders at the West warehouse; the contract caps markup at $0.25.

**Northwind Traders** and **Bluepeak Goods** stayed under the cap.`;

export default defineDocs([
  {
    name: 'TexoActivityTree',
    category: 'AI agent steps',
    summary:
      "One run of an agent's thinking and actions: a summary line over a tree of steps, live while it works, folded when done.",
    do: [
      "Pass the run's AI SDK parts: `reasoning` for the thinking summary, tool parts named for their kind (`tool-query`, `tool-read`, `tool-spec`, `tool-write`, `tool-check`, `tool-build`).",
      'Give each tool part a `title` (what it acted on) and a one-line string `output` (what came of it); the full input and any error open on tap.',
      'Set `live` while the run works and pass `seconds` once it is done, so it folds to "Worked 8s · 3 steps".',
    ],
    dont: [
      'Do not stream raw model tokens into it; a reasoning part holds the thinking summary.',
      'Do not force it open with `open`; it opens while live and folds after, unless the reader toggled it.',
    ],
    layout: 'block',
    examples: {
      Live: () => <TexoActivityTree parts={questionRun} live />,
      Done: () => (
        <TexoActivityTree parts={questionRun.slice(0, 2)} seconds={8} />
      ),
      Expanded: () => (
        <TexoActivityTree parts={changeRun} seconds={21} defaultOpen />
      ),
      'Failed check': () => (
        <TexoActivityTree parts={failedRun} seconds={14} defaultOpen />
      ),
    },
  },
  {
    name: 'TexoSpinner',
    category: 'AI agent steps',
    summary:
      'Nine dots brightening in a diagonal wave: the working sign of an activity row, in the text color around it.',
    do: [
      'Put it beside the words that say what is working ("Thinking…", "Querying…").',
      'Give it a `label` when nothing beside it says what is working.',
    ],
    dont: ['Do not use it as a page loader; use `BaseLoader`.'],
    examples: {
      'Beside a status': () => (
        <BaseGroup gap="xs">
          <TexoSpinner label="Working" />
          <BaseText size="sm" c="dimmed">
            Thinking…
          </BaseText>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'TexoReasoning',
    category: 'AI agent steps',
    summary: "The model's thinking as a step that opens while it streams.",
    do: [
      'Pass the AI SDK `part` and the chat `streaming` flag, or `text` and `streaming` yourself.',
      'Pass `duration` when the server measured it; otherwise it is timed from when streaming started.',
      'Put it in the same `TexoTrace` as the tool calls of the turn.',
    ],
    dont: [
      'Do not force it open with `open`; it opens while streaming and leaves the choice to the reader after.',
    ],
    examples: {
      Thinking: () => (
        <TexoTrace>
          <TexoReasoning streaming text={thinkingSoFar} />
        </TexoTrace>
      ),
      Finished: () => (
        <TexoTrace>
          <TexoReasoning duration={12} text={finishedThinking} defaultOpen />
        </TexoTrace>
      ),
    },
  },
  {
    name: 'TexoTool',
    category: 'AI agent steps',
    summary: 'One tool call as a step that expands into its input and output.',
    do: [
      'Pass the AI SDK tool `part` and the chat `streaming` flag; the state sets the status and the verb.',
      'Use `formatTitle` to say what the call acted on ("Ran the overspend report for Dec 8").',
      'Render a `TexoConfirmation` instead while the part is `approval-requested`.',
    ],
    dont: [
      'Do not show the call as running after the chat stopped; pass `streaming={false}` so it reads as failed.',
    ],
    layout: 'block',
    examples: {
      States: () => (
        <TexoTrace>
          <TexoTool
            name="searchOrders"
            icon={<IconSearch size={16} />}
            formatTitle={({ verb }) =>
              `${verb} the order-up search for Dec 8 to Dec 14`
            }
            description="61 results"
            input={{ from: '2026-12-08', to: '2026-12-14' }}
            output="61 orders, 15 accounts, 4 suppliers"
          />
          <TexoTool
            name="runOverspendReport"
            icon={<IconReportMoney size={16} />}
            status="running"
            formatTitle={({ verb }) => `${verb} the overspend report`}
          />
          <TexoTool
            name="fetchListPrices"
            icon={<IconWorldSearch size={16} />}
            status="error"
            formatTitle={({ verb }) => `${verb} the list price lookup`}
            errorText="The price feed timed out after 30s."
          />
        </TexoTrace>
      ),
      'From a part': () => (
        <TexoTrace>
          <TexoTool
            part={reportPart}
            icon={<IconReportMoney size={16} />}
            formatTitle={({ verb }) =>
              `${verb} the overspend report for Dec 8 to Dec 14`
            }
            defaultOpen
          />
        </TexoTrace>
      ),
    },
  },
  {
    name: 'TexoConfirmation',
    category: 'AI agent steps',
    summary: 'Asks to approve or deny a tool call before it runs.',
    do: [
      'Name exactly what will happen in the question ("Email the report to 3 suppliers?").',
      'Pass the tool `part` and `onRespond={addToolApprovalResponse}`; it answers with the approval id.',
      'Put it under the trace, outside `TexoTrace`: it is a question, not a step.',
    ],
    dont: [
      'Do not ask for read-only calls; approval is for actions that change or send something.',
    ],
    layout: 'block',
    examples: {
      Asking: () => (
        <TexoConfirmation
          icon={<IconMail size={18} />}
          title="Email the overspend report to 3 suppliers?"
          description="Acme Supply, Northwind Traders and Bluepeak Goods get the Dec 8 to Dec 14 report from audits@example.com."
        />
      ),
      Answered: () => (
        <BaseStack gap="sm">
          <TexoConfirmation
            icon={<IconMail size={18} />}
            title="Email the overspend report to Acme Supply?"
            state="approved"
          />
          <TexoConfirmation
            icon={<IconMail size={18} />}
            title="Email the overspend report to Northwind Traders?"
            state="denied"
            reason="Northwind Traders stayed under the markup cap."
          />
        </BaseStack>
      ),
    },
  },
  {
    name: 'TexoPlan',
    category: 'AI agent steps',
    summary: "The agent's plan as a checklist with progress (2 of 5 done).",
    do: [
      'Send the whole plan on every update (an AI SDK data part with a fixed `id`) and pass its `steps`.',
      'Set `streaming` while the agent still works the plan.',
    ],
    dont: [
      'Do not use it when steps are not known up front; use `TexoTask` and add steps as they happen.',
    ],
    examples: {
      'In progress': () => (
        <TexoPlan
          title="Audit order spend for Dec 8 to Dec 14"
          description="Find orders over the contract markup and tell the suppliers."
          steps={auditPlan}
        />
      ),
      'Failed step': () => (
        <TexoPlan title="November invoice audit" steps={failedPlan} />
      ),
    },
  },
  {
    name: 'TexoQueue',
    category: 'AI agent steps',
    summary: "The agent's todo list in to do and completed sections.",
    do: [
      'Pass the latest full list; items move from "to do" to "completed" by status.',
      'Pass `streaming={false}` when the chat stops so the item in progress stops spinning.',
      'Add `onRunNow` and `onRemove` only when the agent honors them.',
    ],
    examples: {
      'Todo list': () => {
        const [items, setItems] = useState(auditTodos);
        return (
          <TexoQueue
            items={items}
            onRemove={(id) =>
              setItems((all) => all.filter((item) => item.id !== id))
            }
            onRunNow={(id) =>
              setItems((all) =>
                all.map((item) =>
                  item.id === id
                    ? { ...item, status: 'running' }
                    : item.status === 'running'
                      ? { ...item, status: 'pending' }
                      : item,
                ),
              )
            }
          />
        );
      },
    },
  },
  {
    name: 'TexoTask',
    category: 'AI agent steps',
    summary: 'A task with the steps the agent takes for it as they happen.',
    do: [
      'Title it in the tense of its status: "Checking Acme Supply invoices" while it runs, "Checked" after.',
      'Leave `status` unset so it follows its steps, and let it open while it runs.',
      'Put a touched file in `file` so it shows as a badge.',
    ],
    dont: ['Do not use it for a list decided up front; that is a `TexoPlan`.'],
    examples: {
      Running: () => (
        <TexoTrace>
          <TexoTask
            title="Checking Acme Supply invoices"
            items={invoiceSteps}
          />
        </TexoTrace>
      ),
      Finished: () => (
        <TexoTrace>
          <TexoTask
            title="Checked Northwind Traders invoices"
            description="2 steps"
            items={[
              {
                id: 'search',
                title: 'Searched invoices for Northwind Traders',
                icon: <IconSearch size={16} />,
                description: '3 results',
              },
              {
                id: 'compare',
                title: 'Compared invoice lines to orders',
                icon: <IconCalculator size={16} />,
              },
            ]}
          />
          <TexoTask
            title="Failed to check Bluepeak Goods invoices"
            items={[
              {
                id: 'search',
                title: 'Failed to open the Bluepeak Goods portal',
                icon: <IconSearch size={16} />,
                status: 'error',
              },
            ]}
          />
        </TexoTrace>
      ),
    },
  },
  {
    name: 'TexoChainOfThought',
    category: 'AI agent steps',
    summary: 'A summary step that expands into the steps behind an answer.',
    do: [
      'Set `streaming` until the reply text starts; the summary opens while it runs.',
      "Put web search hits in a step's `results`; they show as hostname badges.",
      'Pass `title` when the default "Researched" does not fit the work.',
    ],
    examples: {
      Finished: () => (
        <TexoTrace>
          <TexoChainOfThought steps={priceSteps} defaultOpen />
        </TexoTrace>
      ),
      Researching: () => (
        <TexoTrace>
          <TexoChainOfThought
            steps={[
              {
                id: 'orders',
                title: 'Searched orders for Dec 8 to Dec 14',
                icon: <IconDatabaseSearch size={16} />,
                description: '61 results',
              },
              {
                id: 'web',
                title: 'Searching the web for list price price indexes',
                status: 'running',
              },
            ]}
          />
        </TexoTrace>
      ),
    },
  },
  {
    name: 'TexoSubagent',
    category: 'AI agent steps',
    summary: 'A subagent run with its task, tool calls and result.',
    do: [
      'Name it so the title reads well: `name="the supplier research agent"` reads "Ran the supplier research agent".',
      'Pass its tool parts in `parts` (or `TexoTool` children) and its final text in `result`.',
      'Show how long it ran in `duration`.',
    ],
    layout: 'block',
    examples: {
      Finished: () => (
        <TexoTrace>
          <TexoSubagent
            name="the supplier research agent"
            duration={48}
            model="claude-sonnet-4.5"
            tools={['searchInvoices', 'readContract']}
            task="Check which suppliers billed over the contract markup for Dec 8 to Dec 14."
            result={supplierFindings}
            defaultOpen
          >
            <TexoTool
              name="searchInvoices"
              icon={<IconSearch size={16} />}
              title="Searched invoices for 3 suppliers"
              description="11 invoices"
            />
            <TexoTool
              name="readContract"
              icon={<IconFileText size={16} />}
              title="Read the Acme Supply contract"
            />
          </TexoSubagent>
        </TexoTrace>
      ),
      Running: () => (
        <TexoTrace>
          <TexoSubagent
            name="the supplier research agent"
            status="running"
            task="Check which suppliers billed over the contract markup."
          >
            <TexoTool
              name="searchInvoices"
              icon={<IconSearch size={16} />}
              title="Searched invoices for 3 suppliers"
              description="11 invoices"
            />
            <TexoTool
              name="readContract"
              icon={<IconFileText size={16} />}
              status="running"
              title="Reading the Acme Supply contract"
            />
          </TexoSubagent>
        </TexoTrace>
      ),
    },
  },
]);
