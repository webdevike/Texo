// Spec path: the same ask, the same `claude -p` (no tools, empty cwd), but the model writes an OpenUI Lang page spec.
// usage: bun harness/spec.ts <label> <prompt> [--model sonnet] [--edit <runs/x.spec>]
import { spawn } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createInterface } from 'node:readline';
import { createStreamingParser } from '../repo/packages/ui/node_modules/@openuidev/react-lang';
import { texoSpecLibrary } from '../repo/packages/ui/src/spec/spec';

const args = process.argv.slice(2);
const [label, prompt] = args;
const flag = (k: string) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const model = flag('--model');
const edit = flag('--edit');
const here = (p: string) => new URL('../' + p, import.meta.url).pathname;
const fuel = here('repo/examples/fuel/');

const guide = texoSpecLibrary.prompt({
  preamble:
    "You change one page of a Texo business app for the signed-in user by writing the page as an OpenUI Lang spec. The platform renders it with the app's own components and reads data in the user's scope. Output ONLY the program: no prose, no code fences.",
  additionalRules: [
    'Write `root = ...` first, then each block, then its data, so the page streams in top-down.',
    'A new page: root = Page(...). Blocks added to an existing page (Overview, Invoices, Trucks): root = Add("<Page>", [...]) with only the new blocks.',
    'Data comes only from Records/Totals (always the viewer\'s own scope), joined with Join and extended with Compute. Never type numbers from the data in.',
    'Expressions are not JavaScript: only fields, numbers, + - * / %, comparisons, a ? b : c and the listed functions.',
    'A field the data does not have cannot be used: build from the fields that exist and say what you left out with a dimmed Text.',
  ],
  examples: [
    `root = Add("Overview", [perSupplier])
perSupplier = Section("Overpaid per supplier", [chart])
chart = Chart("bar", bySupplier, "supplier", [Series("savings", "Overpaid")], "-savings")
bySupplier = Totals("invoices", "supplier", null, 30)`,
  ],
});
const context = readFileSync(fuel + 'base/CONTEXT.md', 'utf8');
const input =
  guide +
  '\n\n# The app\n' +
  context +
  '\nSigned-in user: {"id":"dana","name":"Dana","title":"fleet owner","role":"admin","scopeLabel":"all trucks in your fleets"}\n' +
  (edit ? `\n# The page as it is now (return the COMPLETE new program)\n${readFileSync(edit, 'utf8')}\n` : '') +
  '\nRequested: ' +
  JSON.stringify(prompt);

const schema = texoSpecLibrary.toJSONSchema();
const parser = createStreamingParser(schema, 'Page');
const blocks = new Set(['Table', 'Chart', 'Stats']);
type El = { type?: string; typeName?: string; props?: Record<string, unknown>; partial?: boolean };
const isEl = (v: unknown): v is El => !!v && typeof v === 'object' && (v as El).type === 'element';
/** Blocks whose whole subtree has parsed (renderable with data). */
function readyBlocks(v: unknown, out: string[] = []): string[] {
  if (Array.isArray(v)) v.forEach((x) => readyBlocks(x, out));
  else if (isEl(v)) {
    if (blocks.has(v.typeName!) && complete(v)) out.push(v.typeName!);
    Object.values(v.props ?? {}).forEach((x) => readyBlocks(x, out));
  }
  return out;
}
const complete = (v: unknown): boolean =>
  Array.isArray(v) ? v.every(complete) : isEl(v) ? !v.partial && Object.values(v.props ?? {}).every(complete) : true;

const cwd = mkdtempSync(tmpdir() + '/texo-spec-');
const t0 = performance.now();
const ms = () => +((performance.now() - t0) / 1000).toFixed(2);
const child = spawn(
  'claude',
  ['-p', '--tools', '', '--strict-mcp-config', '--output-format', 'stream-json', '--verbose', '--include-partial-messages', ...(model ? ['--model', model] : [])],
  { cwd, stdio: ['pipe', 'pipe', 'pipe'] },
);
child.stdin.end(input);
let text = '';
let usedModel = '';
let firstToken: number | null = null,
  firstShell: number | null = null,
  firstBlock: number | null = null;
const samples: [number, number][] = [];
let result: Record<string, unknown> | null = null;
for await (const line of createInterface({ input: child.stdout })) {
  if (!line.startsWith('{')) continue;
  const ev = JSON.parse(line);
  if (ev.type === 'system' && ev.model) usedModel = ev.model;
  if (ev.type === 'result') result = ev;
  const d = ev.event?.delta;
  if (ev.type !== 'stream_event' || d?.type !== 'text_delta') continue;
  text += d.text;
  const t = ms();
  firstToken ??= t;
  samples.push([t, text.length]);
  const r = parser.set(text.replace(/^```\w*\n?/, ''));
  if (r.root && firstShell === null) firstShell = t;
  if (firstBlock === null && readyBlocks(r.root).length) firstBlock = t;
}
const done = ms();
const spec = text.replace(/^```\w*\n?/, '').replace(/\n?```\s*$/, '').trim() + '\n';
const final = createStreamingParser(schema, 'Page').push(spec, true);
mkdirSync(here('runs'), { recursive: true });
writeFileSync(here(`runs/${label}.spec`), spec);
const usage = (result?.usage ?? {}) as Record<string, number>;
const out = {
  label,
  path: 'spec',
  model: usedModel,
  prompt,
  firstToken,
  firstShell,
  firstBlock,
  done,
  chars: spec.length,
  lines: spec.trim().split('\n').length,
  outputTokens: usage.output_tokens,
  inputChars: input.length,
  errors: final.meta.errors,
  unresolved: final.meta.unresolved,
  orphaned: final.meta.orphaned,
  blocks: readyBlocks(final.root),
  samples,
};
writeFileSync(here(`runs/${label}.json`), JSON.stringify(out, null, 2));
appendFileSync(here('runs/log.jsonl'), JSON.stringify({ ...out, samples: undefined }) + '\n');
console.log(JSON.stringify({ ...out, samples: samples.length }, null, 1));
console.log(spec);
