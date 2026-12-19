// Writes Dana's layer in the spike repo so every spec run can be seen on its real host page:
// users/dana/<Page>.tsx = base/<Page>.tsx + <TexoSpec> at the spot the spec's Add() names, picked by `?spec=<label>`.
// `?at=<seconds>` shows the stream prefix the model had written by then (from the run's samples), `?at=0` nothing.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const here = (p: string) => new URL('../' + p, import.meta.url).pathname;
const fuel = here('repo/examples/fuel/');
type Run = { label: string; samples: [number, number][] };
const byPage: Record<string, { label: string; spec: string; at: string; samples: [number, number][] }[]> = {};
for (const f of readdirSync(here('runs')).filter((f) => f.endsWith('.spec'))) {
  const spec = readFileSync(here('runs/' + f), 'utf8');
  const m = /^root = Add\("(\w+)", \[[^\]]*\](?:, "(top|bottom)")?\)/.exec(spec);
  if (!m) throw Error(`${f}: not an Add() spec`);
  const run = JSON.parse(readFileSync(here('runs/' + f.replace('.spec', '.json')), 'utf8')) as Run;
  (byPage[m[1]!] ??= []).push({ label: run.label, spec, at: m[2] ?? 'bottom', samples: run.samples });
}
for (const [page, specs] of Object.entries(byPage)) {
  let src = readFileSync(fuel + `base/${page}.tsx`, 'utf8');
  src = src.replace("} from '@texo/ui';", "  TexoSpec,\n} from '@texo/ui';");
  src = src.replace(/import \{([^}]*)\} from '@fuel\/api';/, (_, names: string) => {
    const set = new Set(names.split(',').map((s) => s.trim()).filter(Boolean));
    set.add('useRows');
    set.add('useSum');
    set.add('useSearchParam');
    return `import { ${[...set].join(', ')} } from '@fuel/api';`;
  });
  const table = `const SPECS: Record<string, { spec: string; at: string; samples: [number, number][] }> = ${JSON.stringify(
    Object.fromEntries(specs.map((s) => [s.label, { spec: s.spec, at: s.at, samples: s.samples }])),
  )};\nconst specData = { useRows, useSum } as never;\n`;
  src = src.replace(/\nexport default function/, `\n${table}\nexport default function`);
  // The pick, at the top of the component.
  src = src.replace(
    new RegExp(`export default function ${page}\\(\\) \\{\\n`),
    `export default function ${page}() {\n  const pick = SPECS[useSearchParam('spec') ?? ''];\n  const at = useSearchParam('at');\n  const cut = pick && at !== null ? (pick.samples.filter(([t]) => t <= Number(at)).at(-1)?.[1] ?? 0) : null;\n  const shown = pick && (cut === null ? pick.spec : pick.spec.slice(0, cut));\n  const spec = shown ? <TexoSpec spec={shown} streaming={cut !== null && cut < pick.spec.length} data={specData} /> : null;\n`,
  );
  const lines = src.split('\n');
  const open = lines.findIndex((l) => l.includes('<TexoPageShell'));
  const top = lines.findIndex((l, i) => i > open && /^ {4}>$/.test(l));
  const bottom = lines.findIndex((l) => l.includes('</TexoPageShell>'));
  if (open < 0 || top < 0 || bottom < 0) throw Error(page + ': no TexoPageShell');
  lines.splice(bottom, 0, `      {pick?.at === 'bottom' && spec}`);
  lines.splice(top + 1, 0, `      {pick?.at === 'top' && spec}`);
  writeFileSync(fuel + `users/dana/${page}.tsx`, lines.join('\n'));
  console.log(page, specs.map((s) => s.label).join(', '));
}
