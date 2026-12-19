// After Relay desktop's activity tree (chat/ActivityTree.tsx): one run of an agent's thinking and actions as a summary
// line over a tree of steps, here built from AI SDK message parts on Texo components.
import {
  IconBulb,
  IconChecklist,
  IconChevronRight,
  IconDatabase,
  IconFileText,
  IconHammer,
  IconLayoutDashboard,
  IconPencil,
  IconTool,
} from '@tabler/icons-react';
import { TexoCodeBlock, TexoStreamingMarkdown } from '@texo/markdown';
import { BaseBox, BaseCollapse, BaseText, BaseUnstyledButton } from '@texo/ui';
import { useEffect, useState, type ReactNode } from 'react';

import type { TexoTraceStatus } from '../trace';
import {
  getTexoToolName,
  getTexoToolStatus,
  isReasoningPart,
  isToolPart,
  type TexoReasoningPart,
  type TexoToolPart,
  type TexoUIMessageAnyPart,
} from '../ui-message';
import classes from './activity.module.css';
import { formatSeconds, useAutoOpen } from './shared';
import { TexoSpinner } from './spinner';

/** What kind of step a part is: its icon, its verb and how the summary line counts it. */
type TexoActivityKind =
  | 'thought'
  | 'query'
  | 'read'
  | 'spec'
  | 'write'
  | 'check'
  | 'build'
  | 'tool';

/** One row of the tree, as `getTexoActivitySteps` reads it from a part. */
interface TexoActivityStep {
  /** Stable key: the tool call id, or the reasoning part's place in the run. */
  id: string;
  kind: TexoActivityKind;
  /** The verb in the tense of its status: "Queried", "Checking", "Check failed". */
  label: string;
  /** One line: what it acted on and what came of it ("trucks: totals by truck · 12 rows"), or a thought's first line. */
  detail: string;
  status: TexoTraceStatus;
  part: TexoReasoningPart | TexoToolPart;
}

/** Tool names (lowercased) by the kind of step they are; any other tool is a `tool` step named by its tool. */
const KIND_BY_TOOL: Record<string, TexoActivityKind> = {
  query: 'query',
  search: 'query',
  sql: 'query',
  read: 'read',
  page: 'read',
  open: 'read',
  fetch: 'read',
  spec: 'spec',
  write: 'write',
  edit: 'write',
  fix: 'write',
  check: 'check',
  test: 'check',
  lint: 'check',
  typecheck: 'check',
  build: 'build',
  deploy: 'build',
  preview: 'build',
};

type Verbs = Record<TexoTraceStatus, string>;
const writeVerbs: Verbs = {
  done: 'Wrote',
  running: 'Writing',
  error: 'Could not write',
  pending: 'Write',
};
const KINDS: Record<
  TexoActivityKind,
  { Icon: typeof IconTool; verbs: Verbs | null }
> = {
  thought: {
    Icon: IconBulb,
    verbs: {
      done: 'Thought',
      running: 'Thinking',
      error: 'Thought',
      pending: 'Thinking',
    },
  },
  query: {
    Icon: IconDatabase,
    verbs: {
      done: 'Queried',
      running: 'Querying',
      error: 'Query failed',
      pending: 'Query',
    },
  },
  read: {
    Icon: IconFileText,
    verbs: {
      done: 'Read',
      running: 'Reading',
      error: 'Could not read',
      pending: 'Read',
    },
  },
  spec: { Icon: IconLayoutDashboard, verbs: writeVerbs },
  write: { Icon: IconPencil, verbs: writeVerbs },
  check: {
    Icon: IconChecklist,
    verbs: {
      done: 'Checked',
      running: 'Checking',
      error: 'Check failed',
      pending: 'Check',
    },
  },
  build: {
    Icon: IconHammer,
    verbs: {
      done: 'Built',
      running: 'Building',
      error: 'Build failed',
      pending: 'Build',
    },
  },
  // A tool with no kind of its own says which tool it was: "Ran searchFillups".
  tool: { Icon: IconTool, verbs: null },
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** How the summary line counts each kind of step: "queried 2 tables". */
const PHRASES: Record<TexoActivityKind, (steps: TexoActivityStep[]) => string> =
  {
    thought: () => 'thought',
    query: (steps) => {
      const tables = new Set(steps.map((s) => tableOf(s.part)));
      return `queried ${plural(tables.has(undefined) ? steps.length : tables.size, 'table')}`;
    },
    read: (steps) => `read ${plural(steps.length, 'page')}`,
    spec: (steps) =>
      steps.length === 1
        ? 'wrote a page spec'
        : `wrote ${steps.length} page specs`,
    write: (steps) => `wrote ${plural(steps.length, 'file')}`,
    check: (steps) => `ran ${plural(steps.length, 'check')}`,
    build: () => 'built it',
    tool: (steps) => `used ${plural(steps.length, 'tool')}`,
  };

/** The table a query names in its input (`{table: "trucks"}`). */
function tableOf(part: TexoReasoningPart | TexoToolPart) {
  const input = 'input' in part ? part.input : undefined;
  return input && typeof input === 'object' && 'table' in input
    ? String(input.table)
    : undefined;
}

/** The first non-empty line of plain text. */
const lineOf = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l !== '') ?? '';

/** A tool's input in one line when it has no title: a string's first line, else its plain values. */
function inputLine(input: unknown) {
  if (typeof input === 'string') return lineOf(input);
  if (!input || typeof input !== 'object') return '';
  return Object.values(input)
    .filter((v) => ['string', 'number', 'boolean'].includes(typeof v))
    .join(', ');
}

/**
 * The rows of a run, in order: each `reasoning` part is a thought, each tool part (`tool-<name>`, `dynamic-tool`) a step
 * of the kind its name says (`query`, `read`/`page`, `spec`, `write`, `check`, `build`, else a tool). A tool part's
 * `title` says what it acted on and a string `output` (or the `errorText`) what came of it. `live`: the run is still
 * working, so a call without output is running (after the run it failed). Other parts are skipped.
 */
export function getTexoActivitySteps(
  parts: readonly TexoUIMessageAnyPart[],
  live = false,
): TexoActivityStep[] {
  const steps: TexoActivityStep[] = [];
  parts.forEach((part, i) => {
    if (isReasoningPart(part)) {
      const status = live && part.state === 'streaming' ? 'running' : 'done';
      if (status === 'done' && !part.text.trim()) return;
      steps.push({
        id: `reasoning-${i}`,
        kind: 'thought',
        label: KINDS.thought.verbs![status],
        // Its first line, emphasis and heading marks dropped.
        detail: lineOf(part.text.replace(/[*_`#>]/g, '')),
        status,
        part,
      });
    } else if (isToolPart(part)) {
      const name = getTexoToolName(part);
      const kind = KIND_BY_TOOL[name.toLowerCase()] ?? 'tool';
      const { status, verb } = getTexoToolStatus(part, live);
      const result =
        part.state === 'output-error'
          ? lineOf(part.errorText ?? '')
          : part.state === 'output-available' && typeof part.output === 'string'
            ? lineOf(part.output)
            : '';
      steps.push({
        id: part.toolCallId,
        kind,
        label: KINDS[kind].verbs?.[status] ?? `${verb} ${name}`,
        detail: [part.title ?? inputLine(part.input), result]
          .filter(Boolean)
          .join(' · '),
        status,
        part,
      });
    }
  });
  return steps;
}

/** The run in one line by kind, in the order each kind first came: "Thought · queried 2 tables · wrote a page spec". */
export function getTexoActivitySummary(steps: TexoActivityStep[]): string {
  const byKind = new Map<TexoActivityKind, TexoActivityStep[]>();
  for (const step of steps)
    byKind.set(step.kind, [...(byKind.get(step.kind) ?? []), step]);
  const text = [...byKind]
    .map(([kind, list]) => PHRASES[kind](list))
    .join(' · ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "4.3s" under a minute, then "2m 05s". */
const elapsed = (seconds: number) =>
  seconds < 60
    ? `${seconds.toFixed(1)}s`
    : `${Math.floor(seconds / 60)}m ${String(Math.floor(seconds % 60)).padStart(2, '0')}s`;

/** Seconds since `key` last changed (the run's current step), ticking every 100 ms. */
function useSecondsSince(key: string) {
  const [since, setSince] = useState(() => ({ key, at: Date.now() }));
  if (since.key !== key) setSince({ key, at: Date.now() });
  const [now, setNow] = useState(() => Date.now());
  // An external clock while the live row shows.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(timer);
  }, []);
  return Math.max(0, now - since.at) / 1000;
}

/** How long a run took, measured from when `live` turned on here to when it turned off (undefined before that). */
function useRunSeconds(live: boolean) {
  const [timing, setTiming] = useState<{
    live: boolean;
    at?: number;
    seconds?: number;
  }>(() => ({ live, at: live ? Date.now() : undefined }));
  if (timing.live !== live)
    setTiming(
      live
        ? { live, at: Date.now() }
        : {
            live,
            seconds:
              timing.at === undefined
                ? undefined
                : Math.max(1, Math.round((Date.now() - timing.at) / 1000)),
          },
    );
  return timing.seconds;
}

/** The detail a step opens to: a thought's text, a tool's input, its output when the line could not hold it, its error. */
function stepBody(step: TexoActivityStep): ReactNode {
  const { part } = step;
  if (isReasoningPart(part))
    return part.text.trim() ? (
      <TexoStreamingMarkdown
        size="sm"
        c="dimmed"
        streaming={step.status === 'running'}
      >
        {part.text}
      </TexoStreamingMarkdown>
    ) : null;
  const blocks: ReactNode[] = [];
  const empty =
    part.input === undefined ||
    part.input === null ||
    part.input === '' ||
    (typeof part.input === 'object' && !Object.keys(part.input).length);
  if (!empty) blocks.push(<Code key="input" value={part.input} />);
  if (part.state === 'output-error' && part.errorText)
    blocks.push(
      <BaseText key="error" size="xs" c="red" className={classes.error}>
        {part.errorText}
      </BaseText>,
    );
  else if (part.state === 'output-available' && part.output !== undefined) {
    if (typeof part.output !== 'string' || lineOf(part.output) !== part.output)
      blocks.push(<Code key="output" value={part.output} />);
    // A one-line result ("42 rows") ends the step's line, which a narrow column cuts off: it shows under the input too.
    else if (blocks.length)
      blocks.push(
        <BaseText key="output" size="xs">
          {part.output}
        </BaseText>,
      );
  }
  return blocks.length ? blocks : null;
}

function Code({ value }: { value: unknown }) {
  const text = typeof value === 'string';
  return (
    <BaseBox className={classes.code}>
      <TexoCodeBlock
        language={text ? 'text' : 'json'}
        code={text ? value : (JSON.stringify(value, null, 2) ?? String(value))}
      />
    </BaseBox>
  );
}

function Step({ step }: { step: TexoActivityStep }) {
  const [open, setOpen] = useState(false);
  const body = stepBody(step);
  const { Icon } = KINDS[step.kind];
  const line = (
    <>
      <Icon size={14} stroke={1.6} className={classes.icon} aria-hidden />
      <span className={classes.text}>
        <span className={classes.label}>
          {step.label}
          {step.status === 'running' && <TexoSpinner label={step.label} />}
        </span>
        {/* An open thought shows its whole text below; its first words would only repeat it. */}
        {step.detail && !(open && step.kind === 'thought') && (
          <span className={classes.detail} title={step.detail}>
            {step.detail}
          </span>
        )}
      </span>
      {body && (
        <IconChevronRight
          size={14}
          className={classes.chevron}
          data-open={open || undefined}
          aria-hidden
        />
      )}
    </>
  );
  return (
    <li
      className={classes.step}
      data-status={step.status}
      data-kind={step.kind}
      data-activity-step
    >
      {body ? (
        <BaseUnstyledButton
          className={classes.row}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {line}
        </BaseUnstyledButton>
      ) : (
        <BaseBox className={classes.row}>{line}</BaseBox>
      )}
      {body && (
        <BaseCollapse expanded={open}>
          <BaseBox className={classes.body}>{body}</BaseBox>
        </BaseCollapse>
      )}
    </li>
  );
}

/** The live row that ends a run still working: the running step's verb, else "Thinking", and its seconds so far. */
function LiveRow({ last }: { last?: TexoActivityStep }) {
  const seconds = useSecondsSince(last ? `${last.id}:${last.status}` : '');
  const verb =
    last?.status === 'running' && last.kind !== 'thought'
      ? last.label
      : 'Thinking';
  return (
    <BaseBox className={classes.live} data-activity-live>
      <TexoSpinner label="Working" />
      <span className={classes.verb} role="status">
        {verb}…
      </span>
      <span className={classes.seconds} aria-hidden>
        {elapsed(seconds)}
      </span>
    </BaseBox>
  );
}

export interface TexoActivityTreeProps {
  /**
   * The run's parts in order, as an AI SDK `UIMessage` holds them: `reasoning` parts (the model's thinking summary)
   * and tool parts (`tool-query`, `tool-spec`, `tool-check`...). Text and other parts are skipped.
   */
  parts: readonly TexoUIMessageAnyPart[];
  /** Still working: the tree stays open and a live "Thinking… 4.3s" row with the dot-grid spinner ends it. */
  live?: boolean;
  /** How long the run took, in seconds, for the folded line ("Worked 8s · 3 steps"); measured here when omitted. */
  seconds?: number;
  /** Controlled open state; when omitted the tree is open while live and folds when done, unless the reader toggled it. */
  open?: boolean;
  /** Start open or folded regardless of `live`. */
  defaultOpen?: boolean;
  /** Called when the reader opens or folds the tree. */
  onOpenChange?: (open: boolean) => void;
}

/**
 * One run of an agent's thinking and actions: a summary line with a chevron over a tree of steps, each an outline icon,
 * a verb and one detail line that opens to the step's real detail. While `live` it is open and ends in a "Thinking…"
 * row with a running timer; done, it folds to "Worked 8s · 3 steps".
 */
export function TexoActivityTree({
  parts,
  live = false,
  seconds,
  open,
  defaultOpen,
  onOpenChange,
}: TexoActivityTreeProps) {
  const steps = getTexoActivitySteps(parts, live);
  const measured = useRunSeconds(live);
  const [opened, setOpened] = useAutoOpen(
    live,
    open,
    defaultOpen,
    onOpenChange,
  );
  const took = seconds ?? measured;
  const failed = steps.filter((s) => s.status === 'error').length;
  const summary =
    live || took === undefined
      ? getTexoActivitySummary(steps)
      : `Worked ${formatSeconds(took)} · ${plural(steps.length, 'step')}`;
  if (!live && !steps.length) return null;
  return (
    <BaseBox
      className={classes.tree}
      data-activity-tree
      data-live={live || undefined}
    >
      {steps.length > 0 && (
        <>
          <BaseUnstyledButton
            className={classes.head}
            aria-expanded={opened}
            onClick={() => setOpened(!opened)}
          >
            <IconChevronRight
              size={14}
              className={classes.chevron}
              data-open={opened || undefined}
              aria-hidden
            />
            <span className={classes.summary}>{summary}</span>
            {failed > 0 && (
              <span className={classes.failed}>· {failed} failed</span>
            )}
          </BaseUnstyledButton>
          <BaseCollapse expanded={opened}>
            <ol className={classes.steps}>
              {steps.map((step) => (
                <Step key={step.id} step={step} />
              ))}
            </ol>
          </BaseCollapse>
        </>
      )}
      {live && <LiveRow last={steps.at(-1)} />}
    </BaseBox>
  );
}
