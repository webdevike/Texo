import { TexoFileTree, TexoInlineCitation, TexoSources, TexoStackTrace, TexoTerminal, TexoTestResults } from '@texo/ai-elements';
import { BaseStack, BaseText } from '@texo/ui';
import { useState } from 'react';

import { defineDocs } from './define';

const auditSources = [
  { url: 'https://files.example.com/contracts/quickfill-2026.pdf', title: 'QuickFill agreement 2026' },
  { url: 'https://files.example.com/contracts/petropoint-2026.pdf', title: 'PetroPoint agreement 2026' },
  { url: 'https://intranet.example.com/policies/fuel', title: 'Fleet fuel policy' },
];

const messageParts = [
  { type: 'source-url' as const, sourceId: 'policy', url: 'https://intranet.example.com/policies/fuel', title: 'Fleet fuel policy' },
  { type: 'source-document' as const, sourceId: 'fills', mediaType: 'text/csv', title: 'Fill-ups, Dec 8 to Dec 14', filename: 'fillups-2026-12-08.csv' },
];

const quickFillCitation = [
  {
    url: 'https://files.example.com/contracts/quickfill-2026.pdf',
    title: 'QuickFill supply agreement 2026',
    quote: 'Diesel is billed at the OPIS rack average plus a margin of no more than $0.12 per gallon.',
  },
];

const limitCitations = [
  { url: 'https://intranet.example.com/policies/fuel', title: 'Fleet fuel policy', quote: 'A single fill may not exceed the tank capacity on file for the vehicle.' },
  { url: 'https://fleet.example.com/vehicles/t-03', title: 'Truck T-03 vehicle record', quote: 'Tank capacity: 30 gallons.' },
];

const testOutput = `> fuel-audit@2.4.0 test
> vitest run

 ✓ jobs/audit/limits.test.ts (8 tests) 34ms
 ✓ jobs/audit/report.test.ts (12 tests) 118ms
 ✓ jobs/audit/suppliers.test.ts (6 tests) 52ms

 Test Files  3 passed (3)
      Tests  26 passed (26)
   Duration  1.84s`;

const buildSoFar = `> fuel-audit@2.4.0 report:weekly
> tsx jobs/audit/report.ts --week 2026-12-08

Loading 61 fill-ups for Dec 8 to Dec 14
Matching suppliers to contracts
  QuickFill: 23 fills, 2026 agreement
  PetroPoint: 19 fills, 2026 agreement`;

const changedFiles = [
  { path: 'jobs/audit/report.ts', status: 'modified' as const, additions: 24, deletions: 6 },
  { path: 'jobs/audit/limits.ts', status: 'added' as const, additions: 58 },
  { path: 'jobs/audit/limits.test.ts', status: 'added' as const, additions: 71 },
  { path: 'jobs/audit/legacy-margins.ts', status: 'deleted' as const, deletions: 40 },
  { path: 'config/suppliers.json', status: 'modified' as const, additions: 3, deletions: 1 },
  { path: 'README.md', status: 'modified' as const, additions: 5 },
];

const reportStack = `TypeError: Cannot read properties of undefined (reading 'margin')
    at contractMargin (/srv/fuel-audit/jobs/audit/suppliers.ts:42:31)
    at overpaidAmount (/srv/fuel-audit/jobs/audit/report.ts:88:14)
    at Array.map (<anonymous>)
    at buildWeeklyReport (/srv/fuel-audit/jobs/audit/report.ts:61:22)
    at async run (/srv/fuel-audit/node_modules/tsx/dist/cli.mjs:53:1408)
    at process.processTicksAndRejections (node:internal/process/task_queues:95:5)`;

const auditSuites = [
  {
    name: 'jobs/audit/limits.test.ts',
    tests: [
      { name: 'flags a fill above tank capacity', status: 'passed' as const, duration: 4 },
      { name: 'allows two fills on the same day under capacity', status: 'passed' as const, duration: 3 },
      { name: 'ignores fills on rental vehicles', status: 'skipped' as const },
    ],
  },
  {
    name: 'jobs/audit/report.test.ts',
    tests: [
      { name: 'totals overpayment per supplier', status: 'passed' as const, duration: 12 },
      {
        name: 'uses the contract margin for PetroPoint',
        status: 'failed' as const,
        duration: 9,
        error: `AssertionError: expected 88.4 to equal 61.2
  at report.test.ts:47:28`,
      },
      { name: 'rounds amounts to cents', status: 'passed' as const, duration: 2 },
    ],
  },
];

export default defineDocs([
  {
    name: 'TexoSources',
    category: 'AI chat',
    summary: 'The links an agent used for a reply, as a "Used 3 sources" line that opens into one link per source.',
    do: [
      'Put it after the reply text, with the `source-url` and `source-document` parts of the message or `{ url, title }` items.',
      'Pass titles when you have them; a link without one shows its domain.',
    ],
    dont: ['Do not turn on `getFavicon` with a third-party favicon service unless the app may call it; `withFavicons` shows domain initials without fetching.'],
    examples: {
      'Reply sources': () => <TexoSources sources={auditSources} defaultOpen />,
      'Message parts': () => <TexoSources sources={messageParts} />,
    },
  },
  {
    name: 'TexoInlineCitation',
    category: 'AI chat',
    summary: 'A source marker inside a sentence that shows the source title, link and quote on hover or focus.',
    do: [
      'Place it right after the claim it supports, inside the text.',
      'Pass every source for the claim; the card pages through them.',
      'Add the passage as `quote` so the reader can check the claim without leaving.',
    ],
    dont: ['Do not use it for a list of sources after the reply; use `TexoSources`.'],
    examples: {
      'In a reply': () => (
        <BaseStack gap="xs" maw={480}>
          <BaseText size="sm">
            QuickFill billed $0.48 over the rack average on 5 fills, well above the $0.12 margin in its contract.
            <TexoInlineCitation sources={quickFillCitation} />
          </BaseText>
          <BaseText size="sm">
            T-03 took 38 gallons on Dec 11, more than its tank holds.
            <TexoInlineCitation sources={limitCitations} label="2" />
          </BaseText>
        </BaseStack>
      ),
    },
  },
  {
    name: 'TexoTerminal',
    category: 'AI agent steps',
    summary: 'A shell command the agent runs, with its exit status and output streaming in under a trace line.',
    do: [
      'Pass the output so far on every update with `streaming` until the command exits, then set `exitCode` and `duration`.',
      'Use the default step variant inside a trace; use `variant="panel"` where the output is the whole point.',
    ],
    dont: ['Do not render command output with `TexoCodeBlock`; it does not follow streaming output or show the exit code.'],
    examples: {
      'Test run': () => <TexoTerminal command="pnpm test" output={testOutput} exitCode={0} duration={1840} defaultOpen />,
      Streaming: () => <TexoTerminal command="pnpm report:weekly" output={buildSoFar} streaming variant="panel" maxHeight={160} />,
    },
  },
  {
    name: 'TexoFileTree',
    category: 'AI agent steps',
    summary: 'The files an agent changed as a folder tree with A/M/D badges and line counts, for review.',
    do: [
      'Pass flat paths from the repository root; folders are built and single-folder chains are joined.',
      'Open the diff of the file in `onSelect`.',
    ],
    dont: ['Do not use it for a single file; a `TexoTraceStep` line is enough.'],
    examples: {
      'Audit changes': () => {
        const [selected, setSelected] = useState<string | null>('jobs/audit/limits.ts');
        return <TexoFileTree files={changedFiles} selected={selected} onSelect={setSelected} aria-label="Files changed in the audit repo" />;
      },
    },
  },
  {
    name: 'TexoStackTrace',
    category: 'AI agent steps',
    summary: 'A failed tool call as a red error line that opens into its stack frames, your own code first.',
    do: [
      'Pass the raw `stack` (or a failed tool part\'s `errorText`); `parseTexoStack` reads V8, Firefox and Safari stacks.',
      'Link your frames to the file with `getFrameHref`.',
    ],
    dont: ['Do not send stacks to the browser in production; they show server file paths.'],
    examples: {
      'Report script': () => <TexoStackTrace stack={reportStack} defaultOpen />,
    },
  },
  {
    name: 'TexoTestResults',
    category: 'AI agent steps',
    summary: 'A test run by the agent with pass and fail counts, its suites and each failure open with its error.',
    do: ['Map your runner\'s report to suites of tests with a status, duration and error.', 'Set `running` while results come in.'],
    dont: ['Do not hide failures behind a collapsed line; they open by default.'],
    examples: {
      'Audit job tests': () => <TexoTestResults suites={auditSuites} duration={2310} />,
    },
  },
]);
