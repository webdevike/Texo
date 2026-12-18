// `pnpm guard`: every gate CI runs, in one command (README.md § Guardrails).
//
//   pnpm guard                     every gate on the whole repo, as CI does
//   pnpm guard lint knip           only those gates
//   pnpm guard lint --staged       a gate on the staged files only (the pre-commit hook, lefthook.yml)
//   pnpm guard commit-msg <file>   the commit-msg hook
//
// Range gates (format outside --staged, secrets, commits) compare with $GUARD_BASE, else the merge-base
// with origin/main.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeSync } from 'node:fs';
import { join } from 'node:path';
import { icm } from './icm.mts';
import {
  git,
  lines,
  ownerOf,
  readJson,
  root,
  workspacePackages,
  workspaceYaml,
} from './lib.mts';
import type { PackageJson } from './lib.mts';

/** Files a gate looks at: the staged files, or undefined for the whole repo. */
type Scope = string[] | undefined;
interface Gate {
  name: string;
  /** What it refuses (also the README's gate table). */
  catches: string;
  /** Not part of a whole-repo run: hook-only gates. */
  hookOnly?: boolean;
  run(scope: Scope, args: string[]): boolean;
}

const bin = (name: string) => join(root, 'node_modules/.bin', name);
const CODE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;
const CI = !!process.env.GITHUB_ACTIONS;
// Synchronous writes keep our lines in order with the output of the tools we spawn.
const out = (line: string) => writeSync(1, `${line}\n`);
const err = (line: string) => writeSync(2, `${line}\n`);

function run(cmd: string, args: string[], cwd = root): boolean {
  const r = spawnSync(cmd, args, { cwd, stdio: 'inherit' });
  if (r.error) err(`${cmd}: ${r.error.message}`);
  return r.status === 0;
}

function fail(message: string): false {
  err(message);
  return false;
}

let baseCache: string | null | undefined;
/**
 * The commit range gates compare with, or null when there is none (no origin/main). GUARD_BASE counts only when it is
 * an ancestor of HEAD: after a force push the commit before the push is not, and may not exist at all.
 */
function base(): string | null {
  if (baseCache !== undefined) return baseCache;
  const fromEnv = process.env.GUARD_BASE;
  if (fromEnv && !/^0+$/.test(fromEnv))
    try {
      git(['merge-base', '--is-ancestor', fromEnv, 'HEAD']);
      return (baseCache = fromEnv);
    } catch {
      // not an ancestor (a force push): the merge-base below
    }
  try {
    return (baseCache = git(['merge-base', 'HEAD', 'origin/main']).trim());
  } catch {
    return (baseCache = null);
  }
}

// --- format -------------------------------------------------------------------------------------
// Prettier (.prettierrc). Files listed in scripts/format-baseline.txt predate the gate and are not
// formatted yet; the list only shrinks: a listed file that is formatted (or gone) fails until its line
// is removed, and a line added since the base (staged: since HEAD) fails too. Markdown and generated
// files are in .prettierignore.
const BASELINE = 'scripts/format-baseline.txt';
const parseBaseline = (text: string): Set<string> =>
  new Set(
    lines(text)
      .filter((l) => !l.startsWith('#'))
      .map((l) => l.trim()),
  );

function format(scope: Scope): boolean {
  const listed = parseBaseline(readFileSync(join(root, BASELINE), 'utf8'));
  const ref = scope ? 'HEAD' : base();
  const before = ((): Set<string> | undefined => {
    if (!ref) return undefined;
    try {
      return parseBaseline(git(['show', `${ref}:${BASELINE}`]));
    } catch {
      return undefined; // the base predates the baseline file
    }
  })();
  const added = before ? [...listed].filter((f) => !before.has(f)) : [];
  if (added.length) {
    fail(
      `format: ${BASELINE} only shrinks; format these files instead of listing them:\n${added.map((f) => `  ${f}`).join('\n')}`,
    );
  }
  const files =
    scope ??
    lines(
      git(['ls-files', '--cached', '--others', '--exclude-standard']),
    ).filter((f) => existsSync(join(root, f)));
  let ok = added.length === 0;
  const check = files.filter((f) => !listed.has(f) || added.includes(f));
  if (
    check.length &&
    !run(bin('prettier'), [
      '--check',
      '--ignore-unknown',
      '--log-level',
      'warn',
      ...check,
    ])
  ) {
    ok = fail(
      `format: run \`pnpm format <file>\` (prettier --write) on the files above.`,
    );
  }
  const shrink = [...listed].filter((f) => !scope || scope.includes(f));
  const gone = shrink.filter((f) => !existsSync(join(root, f)));
  const present = shrink.filter((f) => existsSync(join(root, f)));
  let formatted: string[] = [];
  if (present.length) {
    const r = spawnSync(bin('prettier'), ['--list-different', ...present], {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    });
    const different = new Set(lines(r.stdout));
    formatted = present.filter((f) => !different.has(f));
  }
  if (gone.length || formatted.length) {
    ok = fail(
      `format: remove these lines from ${BASELINE} (the list only shrinks):\n${[...gone, ...formatted].map((f) => `  ${f}`).join('\n')}`,
    );
  }
  return ok;
}

// --- typecheck ----------------------------------------------------------------------------------
const REPO_WIDE = new Set([
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'tsconfig.base.json',
]);

const TYPED = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs|json)$/;

function typecheck(scope: Scope): boolean {
  if (!scope || scope.some((f) => REPO_WIDE.has(f)))
    return run('pnpm', ['typecheck']);
  // A deleted file can break its importers: count staged deletions too.
  const deleted = lines(
    git(['diff', '--cached', '--name-only', '--diff-filter=D']),
  );
  const touched = [...scope, ...deleted].filter((f) => TYPED.test(f));
  const packages = workspacePackages();
  const owners = new Set(
    touched
      .map((f) => ownerOf(packages, f)?.name)
      .filter((n): n is string => !!n),
  );
  let ok = true;
  // `...name`: the package and every package that depends on it.
  if (owners.size)
    ok = run('pnpm', [
      '-r',
      '--no-bail',
      ...[...owners].flatMap((n) => ['--filter', `...${n}`]),
      'typecheck',
    ]);
  if (touched.some((f) => f.startsWith('scripts/')))
    ok = run(bin('tsc'), ['-p', 'scripts']) && ok;
  return ok;
}

// --- secrets ------------------------------------------------------------------------------------
function secrets(scope: Scope): boolean {
  const gitleaks = (args: string[]) =>
    run('gitleaks', [
      'git',
      '--redact',
      '--no-banner',
      '--exit-code',
      '1',
      ...args,
      '.',
    ]);
  if (spawnSync('gitleaks', ['version']).error)
    return fail('secrets: gitleaks is not installed (brew install gitleaks).');
  if (scope) return gitleaks(['--pre-commit', '--staged']);
  const b = base();
  let ok = b ? gitleaks(['--log-opts', `${b}..HEAD`]) : true; // the branch's commits
  ok = gitleaks(['--pre-commit']) && ok; // uncommitted changes
  return ok;
}

// --- generated ----------------------------------------------------------------------------------
// Generated files must match their generators. Staged: after regenerating, nothing may differ from the
// index (what is being committed). Whole repo: regenerating must not change the working tree.
const GENERATED_INPUTS = /^(packages\/(ui|tokens|manifest)\/|pnpm-lock\.yaml$)/;
const GENERATED = [
  'packages/manifest/manifest.json',
  'packages/manifest/components',
  'packages/tokens/schema.json',
  'packages/ui/src/mantine-base.ts',
];

function generated(scope: Scope): boolean {
  if (scope && !scope.some((f) => GENERATED_INPUTS.test(f))) return true;
  const unstaged = () => [
    ...lines(git(['diff', '--name-only', '--', ...GENERATED])),
    ...lines(
      git(['ls-files', '--others', '--exclude-standard', '--', ...GENERATED]),
    ),
  ];
  const snapshot = () =>
    git(['diff', '--', ...GENERATED]) + unstaged().join('\n');
  const before = scope ? '' : snapshot();
  const ok =
    run(
      'bun',
      ['src/generate.ts', '--check'],
      join(root, 'packages/manifest'),
    ) &&
    run('bun', ['scripts/schema.mts'], join(root, 'packages/tokens')) &&
    run('bun', ['scripts/gen-base.mts'], join(root, 'packages/ui'));
  if (!ok) return fail('generated: a generator failed (above).');
  const stale = scope ? unstaged() : snapshot() === before ? [] : unstaged();
  if (stale.length) {
    return fail(
      `generated: these files were stale and are now regenerated; review and commit them:\n${stale.map((f) => `  ${f}`).join('\n')}`,
    );
  }
  return true;
}

// --- boundaries ---------------------------------------------------------------------------------
// Import rules in .dependency-cruiser.cjs; workspace package cycles and layer direction from package.json.
const LAYER = (dir: string) => dir.split('/')[0];
const MAY_DEPEND: Record<string, string[]> = {
  packages: ['packages'],
  apps: ['packages', 'apps'],
  examples: ['packages', 'apps', 'examples'],
};

function packageGraph(): boolean {
  const packages = workspacePackages();
  const byName = new Map(packages.map((p) => [p.name, p]));
  const deps = new Map(
    packages.map((p) => {
      const all = {
        ...p.json.dependencies,
        ...p.json.devDependencies,
        ...p.json.peerDependencies,
        ...p.json.optionalDependencies,
      };
      return [p.name, Object.keys(all).filter((n) => byName.has(n))];
    }),
  );
  const errors: string[] = [];
  for (const p of packages) {
    for (const d of deps.get(p.name)!) {
      const to = byName.get(d)!;
      if (!MAY_DEPEND[LAYER(p.dir)]?.includes(LAYER(to.dir)))
        errors.push(
          `${p.dir}/package.json depends on ${to.name} (${to.dir}): ${LAYER(p.dir)}/* may depend only on ${MAY_DEPEND[LAYER(p.dir)].join(', ')}/*`,
        );
    }
  }
  // Cycles: depth-first search over the declared workspace dependencies.
  const state = new Map<string, 'open' | 'done'>();
  const stack: string[] = [];
  const visit = (name: string) => {
    if (state.get(name) === 'done') return;
    if (state.get(name) === 'open') {
      errors.push(
        `workspace package cycle: ${[...stack.slice(stack.indexOf(name)), name].join(' -> ')}`,
      );
      return;
    }
    state.set(name, 'open');
    stack.push(name);
    for (const d of deps.get(name)!) visit(d);
    stack.pop();
    state.set(name, 'done');
  };
  for (const p of packages) visit(p.name);
  for (const e of errors) err(`boundaries: ${e}`);
  return errors.length === 0;
}

function boundaries(scope: Scope): boolean {
  const targets = scope
    ? scope.filter((f) => CODE.test(f))
    : ['apps', 'packages', 'examples', 'scripts'];
  const imports = targets.length
    ? run(bin('depcruise'), [
        '--config',
        '.dependency-cruiser.cjs',
        '--output-type',
        'err',
        ...targets,
      ])
    : true;
  return packageGraph() && imports;
}

// --- catalog ------------------------------------------------------------------------------------
// One version per shared dependency: a dependency the pnpm catalog lists is declared as `catalog:`,
// and one declared by several packages with its own version uses the same range everywhere.
// peerDependencies state compatibility ranges for consumers and are not checked.
function catalog(): boolean {
  const ws = workspaceYaml();
  const named = ws.catalogs ?? {};
  const manifests: [string, PackageJson][] = [
    ['package.json', readJson<PackageJson>('package.json')],
    ...workspacePackages().map((p): [string, PackageJson] => [
      `${p.dir}/package.json`,
      p.json,
    ]),
  ];
  const errors: string[] = [];
  const ranges = new Map<string, Map<string, string[]>>();
  for (const [file, json] of manifests) {
    for (const field of [
      'dependencies',
      'devDependencies',
      'optionalDependencies',
    ] as const) {
      for (const [dep, spec] of Object.entries(json[field] ?? {})) {
        if (spec.startsWith('workspace:')) continue;
        if (spec.startsWith('catalog:')) {
          const name = spec.slice('catalog:'.length) || 'default';
          const entries = name === 'default' ? ws.catalog : named[name];
          if (!entries?.[dep])
            errors.push(
              `${file}: ${dep} uses "${spec}", but that catalog has no ${dep}`,
            );
          continue;
        }
        if (ws.catalog?.[dep])
          errors.push(
            `${file}: ${dep} pins "${spec}"; the catalog has it, use "catalog:" (pnpm-workspace.yaml)`,
          );
        const seen = ranges.get(dep) ?? new Map<string, string[]>();
        seen.set(spec, [...(seen.get(spec) ?? []), file]);
        ranges.set(dep, seen);
      }
    }
  }
  for (const [dep, seen] of ranges) {
    if (seen.size > 1) {
      errors.push(
        `${dep} has ${seen.size} different ranges (${[...seen].map(([s, f]) => `"${s}" in ${f.join(', ')}`).join('; ')}); add it to the catalog in pnpm-workspace.yaml and use "catalog:"`,
      );
    }
  }
  for (const e of errors) err(`catalog: ${e}`);
  return errors.length === 0;
}

// --- commits ------------------------------------------------------------------------------------
const TYPES = [
  'feat',
  'fix',
  'chore',
  'docs',
  'refactor',
  'test',
  'perf',
  'build',
  'ci',
];
const CONVENTIONAL = new RegExp(
  `^(${TYPES.join('|')})(\\([a-z0-9][a-z0-9./-]*\\))?!?: \\S`,
);
const SUBJECT_MAX = 100;
const GIT_GENERATED = /^(Merge |Revert "|(fixup|squash|amend)! )/;

/** Why a subject line is refused, or null when it is fine. */
function badSubject(subject: string): string | null {
  if (GIT_GENERATED.test(subject)) return null;
  if (!CONVENTIONAL.test(subject))
    return `not a Conventional Commit: "${subject}"\n  expected "<type>(<scope>)?: <subject>" with type one of ${TYPES.join(', ')}, e.g. "fix(ui): keep the table header sticky"`;
  if (subject.length > SUBJECT_MAX)
    return `subject is ${subject.length} characters (max ${SUBJECT_MAX}): "${subject}"`;
  return null;
}

function commitMsg(_scope: Scope, args: string[]): boolean {
  const file = args[0];
  if (!file)
    return fail('commit-msg: pass the message file (lefthook passes {1}).');
  const subject =
    readFileSync(file, 'utf8')
      .split('\n')
      .find((l) => l.trim() && !l.startsWith('#')) ?? '';
  const why = badSubject(subject);
  return why ? fail(`commit-msg: ${why}`) : true;
}

function commits(): boolean {
  const b = base();
  if (!b) return true;
  const bad = lines(git(['log', '--no-merges', '--format=%h %s', `${b}..HEAD`]))
    .map(
      (l) =>
        [
          l.slice(0, l.indexOf(' ')),
          badSubject(l.slice(l.indexOf(' ') + 1)),
        ] as const,
    )
    .filter(([, why]) => why);
  for (const [sha, why] of bad) err(`commits: ${sha} ${why}`);
  return bad.length === 0;
}

// --- registry -----------------------------------------------------------------------------------
const GATES: Gate[] = [
  {
    name: 'lockfile',
    catches: 'pnpm-lock.yaml out of date with a package.json',
    run: () =>
      run('pnpm', [
        'install',
        '--frozen-lockfile',
        '--lockfile-only',
        '--ignore-scripts',
      ]),
  },
  {
    name: 'catalog',
    catches:
      'a package pinning its own version of a catalog dependency; one dependency at different ranges',
    run: () => catalog(),
  },
  {
    name: 'icm',
    catches:
      'AGENTS.md/CLAUDE.md shape, a package without CONTEXT.md or missing from AGENTS.md, budgets, H1s, broken backticked paths',
    run: () => {
      const { errors, files, paths } = icm();
      for (const e of errors)
        err(
          `icm ${e.kind}: ${e.file}${e.line ? `:${e.line}` : ''}  ${e.message}`,
        );
      if (!errors.length) out(`icm: ok (${files} files, ${paths} paths)`);
      return errors.length === 0;
    },
  },
  {
    name: 'commits',
    catches:
      'a commit on the branch whose subject is not a Conventional Commit',
    run: () => commits(),
  },
  {
    name: 'format',
    catches:
      'a file Prettier would change (scripts/format-baseline.txt lists the not-yet-formatted ones; it only shrinks)',
    run: (scope) => format(scope),
  },
  {
    name: 'lint',
    catches: 'Oxlint errors (.oxlintrc.json)',
    run: (scope) => {
      if (!scope) return run('pnpm', ['lint']);
      const files = scope.filter((f) => CODE.test(f));
      return files.length ? run(bin('oxlint'), files) : true;
    },
  },
  {
    name: 'typecheck',
    catches:
      'TypeScript 7.1 errors (staged: the touched packages and their dependents)',
    run: (scope) => typecheck(scope),
  },
  {
    name: 'boundaries',
    catches:
      'packages->apps, anything->examples, @mantine/* outside @texo/ui, deep or relative imports into another package, unresolvable imports, package cycles',
    run: (scope) => boundaries(scope),
  },
  {
    name: 'knip',
    catches: 'unused files, exports and dependencies (knip.jsonc)',
    run: () => run(bin('knip'), ['--no-progress']),
  },
  {
    name: 'generated',
    catches:
      'manifest.json, components/, tokens schema.json or mantine-base.ts out of date with their generators',
    run: (scope) => generated(scope),
  },
  {
    name: 'secrets',
    catches: "secrets in staged changes or the branch's commits (gitleaks)",
    run: (scope) => secrets(scope),
  },
  { name: 'test', catches: 'failing tests', run: () => run('pnpm', ['test']) },
  {
    name: 'build',
    catches: 'a broken production build',
    run: () => run('pnpm', ['build']),
  },
  {
    name: 'commit-msg',
    catches: 'a commit message that is not a Conventional Commit',
    hookOnly: true,
    run: commitMsg,
  },
];

if (import.meta.main) {
  const argv = process.argv.slice(2);
  const staged = argv.includes('--staged');
  const names = argv.filter((a) => GATES.some((g) => g.name === a));
  const rest = argv.filter((a) => a !== '--staged' && !names.includes(a));
  const unknown = names.length ? [] : rest.filter((a) => !a.startsWith('-'));
  if (unknown.length) {
    err(
      `guard: unknown gate ${unknown.join(', ')}; gates: ${GATES.map((g) => g.name).join(', ')}`,
    );
    process.exit(2);
  }
  const scope = staged
    ? lines(git(['diff', '--cached', '--name-only', '--diff-filter=ACMR']))
    : undefined;
  const selected = names.length
    ? GATES.filter((g) => names.includes(g.name))
    : GATES.filter((g) => !g.hookOnly);
  const results: { name: string; ok: boolean; ms: number }[] = [];
  for (const gate of selected) {
    if (selected.length > 1)
      out(CI ? `::group::${gate.name}` : `\n── ${gate.name}`);
    const start = performance.now();
    const ok = gate.run(scope, rest);
    results.push({ name: gate.name, ok, ms: performance.now() - start });
    if (selected.length > 1 && CI) out('::endgroup::');
    if (!ok && CI)
      out(
        `::error title=guard ${gate.name}::${gate.name} failed: ${gate.catches}`,
      );
  }
  if (selected.length > 1) {
    out('\nguard');
    for (const r of results)
      out(
        `  ${r.ok ? 'ok  ' : 'FAIL'} ${r.name.padEnd(11)} ${(r.ms / 1000).toFixed(1)}s`,
      );
  }
  const failed = results.filter((r) => !r.ok);
  if (failed.length)
    err(`\nguard: ${failed.map((r) => r.name).join(', ')} failed`);
  process.exitCode = failed.length ? 1 : 0;
}
