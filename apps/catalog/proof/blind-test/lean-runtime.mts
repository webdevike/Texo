/**
 * The blind agent test as a lean runtime would run it (no coding-agent harness): two model calls.
 *   1. index + request -> the component names it needs
 *   2. index + those components' detail files + request -> theme.json and Page.tsx
 * Writes <attempt>/{Page.tsx,theme.json,lean-runtime.json} with the tokens and cost of each call.
 *
 *   node proof/blind-test/lean-runtime.mts attempt-4 [model]
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [attempt = 'attempt-4', model = 'sonnet'] = process.argv.slice(2);
const out = join(import.meta.dirname, attempt);
const manifestDir = join(import.meta.dirname, '../../../../packages/manifest');
const index = readFileSync(join(manifestDir, 'manifest.json'), 'utf8');
const request = 'a fleet savings dashboard, make it fun';
const system =
  'You build pages for business apps made with Texo. Follow the Texo manifest exactly: only the components, props and tokens it documents. There is no API client yet, so pages use realistic inline sample data.';

interface Result { result: string; total_cost_usd: number; usage: Record<string, number> }
function ask(prompt: string): Result {
  const raw = execFileSync(
    'claude',
    ['-p', '--model', model, '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--system-prompt', system],
    { input: prompt, cwd: '/tmp', maxBuffer: 64 * 1024 * 1024 },
  ).toString();
  return JSON.parse(raw) as Result;
}

const plan = ask(
  `<manifest>\n${index}\n</manifest>\n\nThe user asked: "${request}".\nWhich components, hooks and helpers will the page use? Reply with only a JSON array of their names.`,
);
const names = JSON.parse(plan.result.match(/\[[\s\S]*\]/)![0]) as string[];
const fileOf = (name: string) => {
  const line = index.split('\n').find((l) => l.startsWith(`"${name}:`));
  return line?.match(/\(in (\w+)\.json\)/)?.[1] ?? name;
};
const details = [...new Set(names.map(fileOf))]
  .map((file) => {
    try {
      return `<component file="${file}.json">\n${readFileSync(join(manifestDir, 'components', `${file}.json`), 'utf8')}</component>`;
    } catch {
      return '';
    }
  })
  .join('\n');

const page = ask(
  `<manifest>\n${index}\n</manifest>\n\n${details}\n\nThe user asked: "${request}".\nReply with exactly two fenced code blocks: first \`\`\`json with theme.json (the theme tokens), then \`\`\`tsx with Page.tsx (the page as a default-exported React component).`,
);
const blocks = [...page.result.matchAll(/```(json|tsx)\n([\s\S]*?)```/g)];
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'theme.json'), blocks.find((b) => b[1] === 'json')![2]);
writeFileSync(join(out, 'Page.tsx'), blocks.find((b) => b[1] === 'tsx')![2]);

const calls = { plan: { names, cost: plan.total_cost_usd, usage: plan.usage }, page: { cost: page.total_cost_usd, usage: page.usage } };
const summary = { model, request, components: names.length, totalCostUsd: plan.total_cost_usd + page.total_cost_usd, calls };
writeFileSync(join(out, 'lean-runtime.json'), JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 2));
