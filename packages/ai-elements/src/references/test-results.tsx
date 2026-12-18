// Adapted from shadcn/ui AI Elements Test Results (https://ui.shadcn.com/docs/ai-elements/base/test-results), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import {
  IconCheck,
  IconCircleDashed,
  IconFileCode,
  IconFlask,
  IconX,
} from '@tabler/icons-react';
import { TexoCodeBlock } from '@texo/markdown';
import { BaseBadge, BaseGroup, BaseProgress, BaseStack } from '@texo/ui';

import { TexoTrace, TexoTraceStep } from '../trace';
import { formatTexoDuration } from './utils';

/** One test and how it ended. */
export interface TexoTestCase {
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  /** How long it took, in milliseconds. */
  duration?: number;
  /** The failure message (and stack) of a failed test. */
  error?: string;
}

/** A test file or `describe` block and its tests. */
export interface TexoTestSuite {
  name: string;
  tests: readonly TexoTestCase[];
}

export interface TexoTestResultsProps {
  /** The suites of the run, each with its tests. */
  suites: readonly TexoTestSuite[];
  /** How long the whole run took, in milliseconds. */
  duration?: number;
  /** Set while the run is in progress: the line spins and shows the suites reported so far. */
  running?: boolean;
  /** Line title instead of "Ran 24 tests, 1 failed". */
  title?: string;
  /** Start with the suites open (open by default when a test failed). */
  defaultOpen?: boolean;
}

interface Counts {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
}

function count(tests: readonly TexoTestCase[]): Counts {
  let passed = 0;
  let failed = 0;
  let skipped = 0;
  for (const test of tests) {
    if (test.status === 'passed') passed++;
    else if (test.status === 'failed') failed++;
    else skipped++;
  }
  return { total: tests.length, passed, failed, skipped };
}

function describeCounts({ total, failed, skipped }: Counts) {
  return [
    `${total} ${total === 1 ? 'test' : 'tests'}`,
    failed > 0 && `${failed} failed`,
    skipped > 0 && `${skipped} skipped`,
  ]
    .filter(Boolean)
    .join(', ');
}

function TestLine({ test }: { test: TexoTestCase }) {
  const time =
    test.duration === undefined ? undefined : formatTexoDuration(test.duration);
  if (test.status === 'failed') {
    return (
      <TexoTraceStep
        icon={<IconX size={16} />}
        title={test.name}
        description={time}
        status="error"
        defaultOpen={!!test.error}
      >
        {test.error && <TexoCodeBlock code={test.error} language="text" />}
      </TexoTraceStep>
    );
  }
  if (test.status === 'skipped')
    return (
      <TexoTraceStep
        icon={<IconCircleDashed size={16} />}
        title={`Skipped ${test.name}`}
      />
    );
  return (
    <TexoTraceStep
      icon={<IconCheck size={16} />}
      title={test.name}
      description={time}
    />
  );
}

/** A test run by the agent: pass, fail and skip counts, then each suite and its tests, failures open with their error. */
export function TexoTestResults({
  suites,
  duration,
  running = false,
  title,
  defaultOpen,
}: TexoTestResultsProps) {
  const counts = count(suites.flatMap((suite) => suite.tests));
  const time =
    duration === undefined ? undefined : formatTexoDuration(duration);
  const failed = counts.failed > 0;
  const heading =
    title ??
    (running
      ? counts.total
        ? `Running tests, ${describeCounts(counts)} so far`
        : 'Running tests'
      : `Ran ${describeCounts(counts)}`);
  return (
    <TexoTraceStep
      icon={<IconFlask size={16} />}
      title={heading}
      description={time}
      status={running ? 'running' : failed ? 'error' : 'done'}
      defaultOpen={defaultOpen ?? failed}
    >
      <BaseStack gap="xs">
        <BaseStack gap="2xs">
          <BaseGroup gap="xs">
            <BaseBadge variant="light" color="teal" size="sm">
              {counts.passed} passed
            </BaseBadge>
            {counts.failed > 0 && (
              <BaseBadge variant="light" color="red" size="sm">
                {counts.failed} failed
              </BaseBadge>
            )}
            {counts.skipped > 0 && (
              <BaseBadge variant="light" color="gray" size="sm">
                {counts.skipped} skipped
              </BaseBadge>
            )}
          </BaseGroup>
          {counts.total > 0 && (
            <BaseProgress.Root
              size="xs"
              aria-label={`${counts.passed} of ${counts.total} tests passed`}
            >
              <BaseProgress.Section
                value={(counts.passed / counts.total) * 100}
                color="teal"
              />
              <BaseProgress.Section
                value={(counts.failed / counts.total) * 100}
                color="red"
              />
              <BaseProgress.Section
                value={(counts.skipped / counts.total) * 100}
                color="gray"
              />
            </BaseProgress.Root>
          )}
        </BaseStack>
        <TexoTrace>
          {suites.map((suite, index) => {
            const suiteCounts = count(suite.tests);
            return (
              <TexoTraceStep
                key={`${suite.name}-${index}`}
                icon={<IconFileCode size={16} />}
                title={suite.name}
                description={describeCounts(suiteCounts)}
                status={suiteCounts.failed > 0 ? 'error' : 'done'}
                defaultOpen={suiteCounts.failed > 0}
              >
                <TexoTrace>
                  {suite.tests.map((test, testIndex) => (
                    <TestLine key={`${test.name}-${testIndex}`} test={test} />
                  ))}
                </TexoTrace>
              </TexoTraceStep>
            );
          })}
        </TexoTrace>
      </BaseStack>
    </TexoTraceStep>
  );
}
