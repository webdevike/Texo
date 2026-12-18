import { IconCalculator, IconDatabaseSearch, IconFileText, IconMail, IconReportMoney, IconSearch, IconWorldSearch } from '@tabler/icons-react';
import {
  TexoChainOfThought,
  TexoConfirmation,
  TexoPlan,
  TexoQueue,
  TexoReasoning,
  TexoSubagent,
  TexoTask,
  TexoTool,
  TexoTrace,
  type TexoChainOfThoughtStep,
  type TexoPlanStep,
  type TexoQueueItem,
  type TexoTaskItem,
  type TexoToolPart,
} from '@texo/ai-elements';
import { BaseStack } from '@texo/ui';
import { useState } from 'react';

import { defineDocs } from './define';

const thinkingSoFar = `The audit covers **Dec 8 to Dec 14**. QuickFill's I-80 station priced diesel at $4.39 while the OPIS wholesale rack was $3.91, so the`;

const finishedThinking = `Compared all 61 fill-ups to the OPIS wholesale rack for the same day.

- 9 fills were over the $0.25 markup the contract allows.
- 5 of those are QuickFill on I-80, so the supplier is the pattern, not the drivers.
- T-03 filled twice on Dec 11; the second fill (38 gal) is over the tank's free capacity.`;

const reportPart: TexoToolPart = {
  type: 'tool-runOverspendReport',
  toolCallId: 'call_report',
  state: 'output-available',
  input: { from: '2026-12-08', to: '2026-12-14', markupLimit: 0.25 },
  output: { fills: 61, overLimit: 9, overpaid: 412.6, topSupplier: 'QuickFill' },
};

const auditPlan: TexoPlanStep[] = [
  { id: 'pull', title: 'Pull fill-ups for Dec 8 to Dec 14', status: 'done', description: '61 fill-ups across 15 trucks and 4 suppliers.' },
  { id: 'prices', title: 'Match each fill to the OPIS wholesale rack', status: 'done' },
  { id: 'report', title: 'Run the overspend report', status: 'running' },
  { id: 'doubles', title: 'Flag double fills on the same day', status: 'pending' },
  { id: 'email', title: 'Draft the supplier emails', status: 'pending' },
];

const failedPlan: TexoPlanStep[] = [
  { id: 'pull', title: 'Pull fill-ups for Nov 2026', status: 'done' },
  { id: 'prices', title: 'Match each fill to the OPIS wholesale rack', status: 'error', description: 'The OPIS feed returned no prices for Nov 27 (Thanksgiving).' },
  { id: 'report', title: 'Run the overspend report', status: 'pending' },
];

const auditTodos: TexoQueueItem[] = [
  { id: 'quickfill', title: 'Email QuickFill about the I-80 markup', status: 'running' },
  { id: 't03', title: "Flag T-03's double fill on Dec 11", status: 'pending', description: "The second fill was 38 gallons, over the tank's free capacity." },
  { id: 'cards', title: 'Lock fuel cards for unassigned trucks', status: 'pending' },
  { id: 'pull', title: 'Pull fill-ups for Dec 8 to Dec 14', status: 'done' },
  { id: 'report', title: 'Run the overspend report', status: 'done' },
];

const invoiceSteps: TexoTaskItem[] = [
  { id: 'search', title: 'Searched invoices for QuickFill', icon: <IconSearch size={16} />, description: '4 results' },
  { id: 'contract', title: 'Read', file: 'quickfill-contract-2026.pdf', icon: <IconFileText size={16} /> },
  { id: 'compare', title: 'Comparing invoice lines to fill-ups', icon: <IconCalculator size={16} />, status: 'running' },
];

const priceSteps: TexoChainOfThoughtStep[] = [
  { id: 'fills', title: 'Searched fill-ups for Dec 8 to Dec 14', icon: <IconDatabaseSearch size={16} />, description: '61 results' },
  {
    id: 'web',
    title: 'Searched the web for diesel rack prices',
    icon: <IconWorldSearch size={16} />,
    defaultOpen: true,
    results: [
      { url: 'https://www.eia.gov/petroleum/gasdiesel/', title: 'Gasoline and Diesel Fuel Update' },
      { url: 'https://www.opisnet.com/product/pricing/spot/', title: 'OPIS spot prices' },
      { url: 'https://www.dtnpf.com/agriculture/web/ag/markets', title: 'DTN fuel markets' },
    ],
  },
  { id: 'contract', title: 'Read the QuickFill markup clause', icon: <IconFileText size={16} />, detail: 'Markup over the OPIS rack is capped at $0.25 per gallon.' },
];

const supplierFindings = `**QuickFill** billed $0.48 over rack on 5 fills at the I-80 station; the contract caps markup at $0.25.

**PetroPoint** and **Fleetway** stayed under the cap.`;

export default defineDocs([
  {
    name: 'TexoReasoning',
    category: 'AI agent steps',
    summary: "The model's thinking as a step that opens while it streams.",
    do: [
      'Pass the AI SDK `part` and the chat `streaming` flag, or `text` and `streaming` yourself.',
      'Pass `duration` when the server measured it; otherwise it is timed from when streaming started.',
      'Put it in the same `TexoTrace` as the tool calls of the turn.',
    ],
    dont: ['Do not force it open with `open`; it opens while streaming and leaves the choice to the reader after.'],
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
    dont: ['Do not show the call as running after the chat stopped; pass `streaming={false}` so it reads as failed.'],
    layout: 'block',
    examples: {
      States: () => (
        <TexoTrace>
          <TexoTool
            name="searchFillups"
            icon={<IconSearch size={16} />}
            formatTitle={({ verb }) => `${verb} the fill-up search for Dec 8 to Dec 14`}
            description="61 results"
            input={{ from: '2026-12-08', to: '2026-12-14' }}
            output="61 fill-ups, 15 trucks, 4 suppliers"
          />
          <TexoTool name="runOverspendReport" icon={<IconReportMoney size={16} />} status="running" formatTitle={({ verb }) => `${verb} the overspend report`} />
          <TexoTool
            name="fetchRackPrices"
            icon={<IconWorldSearch size={16} />}
            status="error"
            formatTitle={({ verb }) => `${verb} the OPIS price lookup`}
            errorText="The OPIS feed timed out after 30s."
          />
        </TexoTrace>
      ),
      'From a part': () => (
        <TexoTrace>
          <TexoTool
            part={reportPart}
            icon={<IconReportMoney size={16} />}
            formatTitle={({ verb }) => `${verb} the overspend report for Dec 8 to Dec 14`}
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
    dont: ['Do not ask for read-only calls; approval is for actions that change or send something.'],
    layout: 'block',
    examples: {
      Asking: () => (
        <TexoConfirmation
          icon={<IconMail size={18} />}
          title="Email the overspend report to 3 suppliers?"
          description="QuickFill, PetroPoint and Fleetway get the Dec 8 to Dec 14 report from audits@fleetco.com."
        />
      ),
      Answered: () => (
        <BaseStack gap="sm">
          <TexoConfirmation icon={<IconMail size={18} />} title="Email the overspend report to QuickFill?" state="approved" />
          <TexoConfirmation
            icon={<IconMail size={18} />}
            title="Email the overspend report to PetroPoint?"
            state="denied"
            reason="PetroPoint stayed under the markup cap."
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
    dont: ['Do not use it when steps are not known up front; use `TexoTask` and add steps as they happen.'],
    examples: {
      'In progress': () => (
        <TexoPlan title="Audit fuel spend for Dec 8 to Dec 14" description="Find fills over the contract markup and tell the suppliers." steps={auditPlan} />
      ),
      'Failed step': () => <TexoPlan title="November fuel audit" steps={failedPlan} />,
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
            onRemove={(id) => setItems((all) => all.filter((item) => item.id !== id))}
            onRunNow={(id) =>
              setItems((all) => all.map((item) => (item.id === id ? { ...item, status: 'running' } : item.status === 'running' ? { ...item, status: 'pending' } : item)))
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
      'Title it in the tense of its status: "Checking QuickFill invoices" while it runs, "Checked" after.',
      'Leave `status` unset so it follows its steps, and let it open while it runs.',
      'Put a touched file in `file` so it shows as a badge.',
    ],
    dont: ['Do not use it for a list decided up front; that is a `TexoPlan`.'],
    examples: {
      Running: () => (
        <TexoTrace>
          <TexoTask title="Checking QuickFill invoices" items={invoiceSteps} />
        </TexoTrace>
      ),
      Finished: () => (
        <TexoTrace>
          <TexoTask
            title="Checked PetroPoint invoices"
            description="2 steps"
            items={[
              { id: 'search', title: 'Searched invoices for PetroPoint', icon: <IconSearch size={16} />, description: '3 results' },
              { id: 'compare', title: 'Compared invoice lines to fill-ups', icon: <IconCalculator size={16} /> },
            ]}
          />
          <TexoTask
            title="Failed to check Fleetway invoices"
            items={[{ id: 'search', title: 'Failed to open the Fleetway portal', icon: <IconSearch size={16} />, status: 'error' }]}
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
              { id: 'fills', title: 'Searched fill-ups for Dec 8 to Dec 14', icon: <IconDatabaseSearch size={16} />, description: '61 results' },
              { id: 'web', title: 'Searching the web for diesel rack prices', status: 'running' },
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
            <TexoTool name="searchInvoices" icon={<IconSearch size={16} />} title="Searched invoices for 3 suppliers" description="11 invoices" />
            <TexoTool name="readContract" icon={<IconFileText size={16} />} title="Read the QuickFill contract" />
          </TexoSubagent>
        </TexoTrace>
      ),
      Running: () => (
        <TexoTrace>
          <TexoSubagent name="the supplier research agent" status="running" task="Check which suppliers billed over the contract markup.">
            <TexoTool name="searchInvoices" icon={<IconSearch size={16} />} title="Searched invoices for 3 suppliers" description="11 invoices" />
            <TexoTool name="readContract" icon={<IconFileText size={16} />} status="running" title="Reading the QuickFill contract" />
          </TexoSubagent>
        </TexoTrace>
      ),
    },
  },
]);
