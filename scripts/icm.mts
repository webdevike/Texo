// ICM check (`pnpm icm`): the repo's agent docs keep their shape. Small routers, one home per fact,
// every path resolves.
//
//   claude   CLAUDE.md is exactly `@AGENTS.md`
//   router   AGENTS.md is at most 60 lines and names every workspace package (as `apps/x`, `packages/x`...)
//   context  every workspace package has a CONTEXT.md of at most 600 tokens (tokens = bytes / 4)
//   h1       every checked markdown file starts with an H1 (after frontmatter)
//   path     every backticked path resolves: in a package's docs from the package folder when its first
//            segment is there, else from the repo root when its first segment is a top-level entry. Gitignored paths
//            (build output, local state), placeholders (`<Name>`, `*`) and paths in another repo
//            (`repo:path`) are skipped.
//
// Checked files: AGENTS.md, CLAUDE.md, README.md, and in every workspace package its CONTEXT.md,
// README.md and docs/*.md. A workspace package git does not track (its package.json untracked or gitignored: an app
// dropped into examples/ that lives in its own repo) is not part of this repo's docs: no router row, no CONTEXT.md.
// Not checked: CHANGELOG.md (history), the CONTEXT.md files of an app's layers (examples/*/base, examples/*/users/*:
// product content the platform feeds to its agent) and proof/.
//
// A recorded deviation is an HTML comment with a reason:
//   <!-- icm: budget 800, <reason> -->   raises that file's budget
//   <!-- icm: no-h1, <reason> -->        exempts it from the H1 rule
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { git, lines, root, workspacePackages } from './lib.mts';

type Kind =
  | 'claude'
  | 'router'
  | 'context'
  | 'budget'
  | 'h1'
  | 'path'
  | 'directive';
export interface IcmError {
  kind: Kind;
  file: string;
  line?: number;
  message: string;
}

const ROUTER_MAX_LINES = 60;
const CONTEXT_MAX_TOKENS = 600;
const DIRECTIVE =
  /<!--\s*icm:\s*(budget\s+(\d+)|no-h1)\s*(?:,\s*([^>]*?))?\s*-->/g;
const PATH_TOKEN = /^[\w.@-]+(\/[\w.@+-]+)*\/?$/;
const HAS_EXTENSION = /\.[a-z0-9]{1,5}$/i;

/** Backticked tokens outside fenced code blocks, with 1-based line numbers. */
function backticked(text: string): { token: string; line: number }[] {
  const out: { token: string; line: number }[] = [];
  let fence = '';
  text.split('\n').forEach((line, i) => {
    const f = /^\s*(```|~~~)/.exec(line);
    if (f) {
      if (!fence) fence = f[1];
      else if (f[1] === fence) fence = '';
      return;
    }
    if (fence) return;
    for (const m of line.matchAll(/`([^`]+)`/g)) {
      for (const raw of m[1].trim().split(/\s+/)) {
        if (raw.includes('://')) continue;
        const token = raw
          .replace(/^[("'[]+/, '')
          .replace(/[)"',.;:\]]+$/, '')
          .replace(/:\d+(-\d+)?$/, '')
          .replace(/#.*$/, '');
        if (token && PATH_TOKEN.test(token) && !token.includes('..'))
          out.push({ token, line: i + 1 });
      }
    }
  });
  return out;
}

function bodyStart(fileLines: string[]): number {
  if (fileLines[0] !== '---') return 0;
  const close = fileLines.indexOf('---', 1);
  return close < 0 ? 0 : close + 1;
}

export function icm(): { errors: IcmError[]; files: number; paths: number } {
  const errors: IcmError[] = [];
  const all = workspacePackages();
  const inGit = new Set(
    lines(
      git([
        'ls-files',
        '--cached',
        '--',
        ...all.map((p) => `${p.dir}/package.json`),
      ]),
    ),
  );
  const packages = all.filter((p) => inGit.has(`${p.dir}/package.json`));
  const tracked = lines(
    git(['ls-files', '--cached', '--others', '--exclude-standard']),
  );
  // Every tracked file and folder: a token is a repo path only when its first segment is one.
  const known = new Set(
    tracked.flatMap((p) =>
      p.split('/').map((_, i, segs) => segs.slice(0, i + 1).join('/')),
    ),
  );

  const files = ['AGENTS.md', 'CLAUDE.md', 'README.md'];
  for (const p of packages) {
    if (!existsSync(join(root, p.dir, 'CONTEXT.md'))) {
      errors.push({
        kind: 'context',
        file: `${p.dir}/CONTEXT.md`,
        message: `missing: every workspace package has a CONTEXT.md (${p.name})`,
      });
    } else files.push(`${p.dir}/CONTEXT.md`);
    if (existsSync(join(root, p.dir, 'README.md')))
      files.push(`${p.dir}/README.md`);
    if (existsSync(join(root, p.dir, 'docs'))) {
      for (const d of readdirSync(join(root, p.dir, 'docs'))
        .filter((f) => f.endsWith('.md'))
        .sort())
        files.push(`${p.dir}/docs/${d}`);
    }
  }

  if (!existsSync(join(root, 'AGENTS.md')))
    errors.push({
      kind: 'router',
      file: 'AGENTS.md',
      message: 'missing: the root router',
    });

  // claude
  const claude = existsSync(join(root, 'CLAUDE.md'))
    ? readFileSync(join(root, 'CLAUDE.md'), 'utf8').trim()
    : '';
  if (claude !== '@AGENTS.md')
    errors.push({
      kind: 'claude',
      file: 'CLAUDE.md',
      message: 'must be exactly `@AGENTS.md`',
    });

  let paths = 0;
  const missing: IcmError[] = [];
  const checked = files.filter((f) => existsSync(join(root, f)));
  for (const file of checked) {
    const text = readFileSync(join(root, file), 'utf8');
    const fileLines = text.split('\n');
    let budget: number | undefined;
    let noH1 = false;
    for (const m of text.matchAll(DIRECTIVE)) {
      if (text[m.index - 1] === '`') continue; // quoted in docs, not a directive
      if (!m[3]) {
        errors.push({
          kind: 'directive',
          file,
          line: text.slice(0, m.index).split('\n').length,
          message: 'deviation needs a reason after the comma',
        });
      } else if (m[2]) budget = Number(m[2]);
      else noH1 = true;
    }

    // router
    if (file === 'AGENTS.md') {
      const n = text.replace(/\n$/, '').split('\n').length;
      if (n > (budget ?? ROUTER_MAX_LINES))
        errors.push({
          kind: 'router',
          file,
          message: `${n} lines (max ${budget ?? ROUTER_MAX_LINES})`,
        });
      const named = new Set(
        backticked(text).map((t) => t.token.replace(/\/$/, '')),
      );
      for (const p of packages) {
        if (!named.has(p.dir))
          errors.push({
            kind: 'router',
            file,
            message: `does not name the workspace package \`${p.dir}\` (${p.name})`,
          });
      }
    }

    // budget
    if (file.endsWith('/CONTEXT.md')) {
      const tokens = Math.round(Buffer.byteLength(text) / 4);
      const max = budget ?? CONTEXT_MAX_TOKENS;
      if (tokens > max)
        errors.push({
          kind: 'budget',
          file,
          message: `~${tokens} tokens (max ${max}${budget ? ', recorded deviation' : ''}); move detail to a file it names`,
        });
    }

    // h1
    if (file !== 'CLAUDE.md' && !noH1) {
      const start = bodyStart(fileLines);
      const first = fileLines.slice(start).findIndex((l) => l.trim() !== '');
      if (first < 0 || !/^# \S/.test(fileLines[start + first])) {
        errors.push({
          kind: 'h1',
          file,
          line: first < 0 ? undefined : start + first + 1,
          message: 'does not start with an H1',
        });
      }
    }

    // path
    // A package's docs name its files from the package folder (`src/index.ts`).
    const dir = packages.find((p) => file.startsWith(`${p.dir}/`))?.dir ?? '.';
    for (const { token, line } of backticked(text)) {
      const clean = token.replace(/\/$/, '');
      const first = clean.split('/')[0];
      let path: string;
      if (dir !== '.' && known.has(`${dir}/${first}`)) path = `${dir}/${clean}`;
      else if (known.has(first)) path = clean;
      else continue; // not a repo path (a package name, a command, a path in another tree)
      if (!clean.includes('/') && !HAS_EXTENSION.test(clean) && path === clean)
        continue; // a bare word that names a top-level entry
      paths++;
      if (!existsSync(join(root, path)))
        missing.push({
          kind: 'path',
          file,
          line,
          message: `\`${token}\` does not resolve (looked for ${path})`,
        });
    }
  }

  // Gitignored paths are build output or local state: not checkable from a checkout.
  if (missing.length) {
    const asked = missing.map((m) => /looked for (\S+)\)$/.exec(m.message)![1]);
    // check-ignore exits 1 when nothing is ignored.
    const r = git(
      ['check-ignore', '--no-index', '--stdin'],
      `${asked.flatMap((p) => [p, `${p}/`]).join('\n')}\n`,
      [0, 1],
    );
    const ignored = new Set(lines(r).map((p) => p.replace(/\/$/, '')));
    missing.forEach((m, i) =>
      ignored.has(asked[i]) ? paths-- : errors.push(m),
    );
  }
  return { errors, files: checked.length, paths };
}

if (import.meta.main) {
  const { errors, files, paths } = icm();
  for (const e of errors)
    console.error(
      `icm ${e.kind}: ${e.file}${e.line ? `:${e.line}` : ''}  ${e.message}`,
    );
  console.log(
    errors.length
      ? `icm: ${errors.length} error(s)`
      : `icm: ok (${files} files, ${paths} paths)`,
  );
  process.exitCode = errors.length ? 1 : 0;
}
