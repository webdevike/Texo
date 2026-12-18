import {
  TexoFileTree,
  TexoInlineCitation,
  TexoSources,
  TexoStackTrace,
  TexoTerminal,
  TexoTestResults,
} from '@texo/ai-elements';
import { BaseStack, BaseText } from '@texo/ui';
import { useState } from 'react';

import { defineDocs } from './define';

const auditSources = [
  {
    url: 'https://files.example.com/contracts/acme-supply-2026.pdf',
    title: 'Acme Supply agreement 2026',
  },
  {
    url: 'https://files.example.com/contracts/northwind-2026.pdf',
    title: 'Northwind Traders agreement 2026',
  },
  {
    url: 'https://intranet.example.com/policies/billing',
    title: 'Billing policy',
  },
];

const messageParts = [
  {
    type: 'source-url' as const,
    sourceId: 'policy',
    url: 'https://intranet.example.com/policies/billing',
    title: 'Billing policy',
  },
  {
    type: 'source-document' as const,
    sourceId: 'orders',
    mediaType: 'text/csv',
    title: 'Orders, Dec 8 to Dec 14',
    filename: 'orders-2026-12-08.csv',
  },
];

const acmeCitation = [
  {
    url: 'https://files.example.com/contracts/acme-supply-2026.pdf',
    title: 'Acme Supply supply agreement 2026',
    quote:
      'Products are billed at the list price plus a margin of no more than $0.12 per unit.',
  },
];

const limitCitations = [
  {
    url: 'https://intranet.example.com/policies/billing',
    title: 'Billing policy',
    quote:
      'A single order may not exceed the credit limit on file for the account.',
  },
  {
    url: 'https://crm.example.com/accounts/acc-03',
    title: 'Account ACC-03 record',
    quote: 'Credit limit: $30,000.',
  },
];

const testOutput = `> invoice-audit@2.4.0 test
> vitest run

 ✓ src/invoices/limits.test.ts (8 tests) 34ms
 ✓ src/invoices/report.test.ts (12 tests) 118ms
 ✓ src/invoices/suppliers.test.ts (6 tests) 52ms

 Test Files  3 passed (3)
      Tests  26 passed (26)
   Duration  1.84s`;

const buildSoFar = `> invoice-audit@2.4.0 report:weekly
> tsx src/invoices/report.ts --week 2026-12-08

Loading 61 orders for Dec 8 to Dec 14
Matching suppliers to contracts
  Acme Supply: 23 orders, 2026 agreement
  Northwind Traders: 19 orders, 2026 agreement`;

const changedFiles = [
  {
    path: 'src/invoices/report.ts',
    status: 'modified' as const,
    additions: 24,
    deletions: 6,
  },
  { path: 'src/invoices/limits.ts', status: 'added' as const, additions: 58 },
  {
    path: 'src/invoices/limits.test.ts',
    status: 'added' as const,
    additions: 71,
  },
  {
    path: 'src/invoices/legacy-margins.ts',
    status: 'deleted' as const,
    deletions: 40,
  },
  {
    path: 'config/suppliers.json',
    status: 'modified' as const,
    additions: 3,
    deletions: 1,
  },
  { path: 'README.md', status: 'modified' as const, additions: 5 },
];

const reportStack = `TypeError: Cannot read properties of undefined (reading 'margin')
    at contractMargin (/srv/invoice-audit/src/invoices/suppliers.ts:42:31)
    at overbilledAmount (/srv/invoice-audit/src/invoices/report.ts:88:14)
    at Array.map (<anonymous>)
    at buildWeeklyReport (/srv/invoice-audit/src/invoices/report.ts:61:22)
    at async run (/srv/invoice-audit/node_modules/tsx/dist/cli.mjs:53:1408)
    at process.processTicksAndRejections (node:internal/process/task_queues:95:5)`;

const auditSuites = [
  {
    name: 'src/invoices/limits.test.ts',
    tests: [
      {
        name: 'flags an order above the credit limit',
        status: 'passed' as const,
        duration: 4,
      },
      {
        name: 'allows two orders on the same day under the limit',
        status: 'passed' as const,
        duration: 3,
      },
      { name: 'ignores orders on trial accounts', status: 'skipped' as const },
    ],
  },
  {
    name: 'src/invoices/report.test.ts',
    tests: [
      {
        name: 'totals overbilling per supplier',
        status: 'passed' as const,
        duration: 12,
      },
      {
        name: 'uses the contract margin for Northwind Traders',
        status: 'failed' as const,
        duration: 9,
        error: `AssertionError: expected 88.4 to equal 61.2
  at report.test.ts:47:28`,
      },
      {
        name: 'rounds amounts to cents',
        status: 'passed' as const,
        duration: 2,
      },
    ],
  },
];

export default defineDocs([
  {
    name: 'TexoSources',
    category: 'AI chat',
    summary:
      'The links an agent used for a reply, as a "Used 3 sources" line that opens into one link per source.',
    do: [
      'Put it after the reply text, with the `source-url` and `source-document` parts of the message or `{ url, title }` items.',
      'Pass titles when you have them; a link without one shows its domain.',
    ],
    dont: [
      'Do not turn on `getFavicon` with a third-party favicon service unless the app may call it; `withFavicons` shows domain initials without fetching.',
    ],
    examples: {
      'Reply sources': () => <TexoSources sources={auditSources} defaultOpen />,
      'Message parts': () => <TexoSources sources={messageParts} />,
    },
  },
  {
    name: 'TexoInlineCitation',
    category: 'AI chat',
    summary:
      'A source marker inside a sentence that shows the source title, link and quote on hover or focus.',
    do: [
      'Place it right after the claim it supports, inside the text.',
      'Pass every source for the claim; the card pages through them.',
      'Add the passage as `quote` so the reader can check the claim without leaving.',
    ],
    dont: [
      'Do not use it for a list of sources after the reply; use `TexoSources`.',
    ],
    examples: {
      'In a reply': () => (
        <BaseStack gap="xs" maw={480}>
          <BaseText size="sm">
            Acme Supply billed $0.48 over the rack average on 5 orders, well
            above the $0.12 margin in its contract.
            <TexoInlineCitation sources={acmeCitation} />
          </BaseText>
          <BaseText size="sm">
            ACC-03 ordered 38 units on Dec 11, more than its credit limit
            allows.
            <TexoInlineCitation sources={limitCitations} label="2" />
          </BaseText>
        </BaseStack>
      ),
    },
  },
  {
    name: 'TexoTerminal',
    category: 'AI agent steps',
    summary:
      'A shell command the agent runs, with its exit status and output streaming in under a trace line.',
    do: [
      'Pass the output so far on every update with `streaming` until the command exits, then set `exitCode` and `duration`.',
      'Use the default step variant inside a trace; use `variant="panel"` where the output is the whole point.',
    ],
    dont: [
      'Do not render command output with `TexoCodeBlock`; it does not follow streaming output or show the exit code.',
    ],
    examples: {
      'Test run': () => (
        <TexoTerminal
          command="pnpm test"
          output={testOutput}
          exitCode={0}
          duration={1840}
          defaultOpen
        />
      ),
      Streaming: () => (
        <TexoTerminal
          command="pnpm report:weekly"
          output={buildSoFar}
          streaming
          variant="panel"
          maxHeight={160}
        />
      ),
    },
  },
  {
    name: 'TexoFileTree',
    category: 'AI agent steps',
    summary:
      'The files an agent changed as a folder tree with A/M/D badges and line counts, for review.',
    do: [
      'Pass flat paths from the repository root; folders are built and single-folder chains are joined.',
      'Open the diff of the file in `onSelect`.',
    ],
    dont: [
      'Do not use it for a single file; a `TexoTraceStep` line is enough.',
    ],
    examples: {
      'Audit changes': () => {
        const [selected, setSelected] = useState<string | null>(
          'src/invoices/limits.ts',
        );
        return (
          <TexoFileTree
            files={changedFiles}
            selected={selected}
            onSelect={setSelected}
            aria-label="Files changed in the audit repo"
          />
        );
      },
    },
  },
  {
    name: 'TexoStackTrace',
    category: 'AI agent steps',
    summary:
      'A failed tool call as a red error line that opens into its stack frames, your own code first.',
    do: [
      "Pass the raw `stack` (or a failed tool part's `errorText`); `parseTexoStack` reads V8, Firefox and Safari stacks.",
      'Link your frames to the file with `getFrameHref`.',
    ],
    dont: [
      'Do not send stacks to the browser in production; they show server file paths.',
    ],
    examples: {
      'Report script': () => <TexoStackTrace stack={reportStack} defaultOpen />,
    },
  },
  {
    name: 'TexoTestResults',
    category: 'AI agent steps',
    summary:
      'A test run by the agent with pass and fail counts, its suites and each failure open with its error.',
    do: [
      "Map your runner's report to suites of tests with a status, duration and error.",
      'Set `running` while results come in.',
    ],
    dont: [
      'Do not hide failures behind a collapsed line; they open by default.',
    ],
    examples: {
      'Audit job tests': () => (
        <TexoTestResults suites={auditSuites} duration={2310} />
      ),
    },
  },
]);
