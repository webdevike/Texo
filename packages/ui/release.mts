/**
 * Publish @texo/ui as a git-installable package: one artifact with everything an app needs.
 *
 *   dist/                 the component library (Vite lib build, @texo/tokens bundled in) + .d.ts
 *   dist/eslint.js        @texo/eslint-plugin        -> .oxlintrc.json jsPlugins: "@texo/ui/eslint"
 *   dist/quality*.js      @texo/quality + CLI        -> texo-quality <url>
 *   dist/cli.js           texo init                  -> npx -p github:webdevike/Texo#ui-v<version> texo init my-app
 *   dist/ai-elements/     @texo/ai-elements          -> "@texo/ui/ai-elements" (texo init aliases @texo/ai-elements to it)
 *   dist/markdown/        @texo/markdown             -> "@texo/ui/markdown" (texo init aliases @texo/markdown to it)
 *   manifest.json         @texo/manifest index       -> node_modules/@texo/ui/manifest.json
 *   components/*.json     one file per component (full props, do/don't, example), read on demand
 *   tokens.schema.json    the theme file JSON Schema
 *
 * The tree is committed to the orphan branch `ui-release` and tagged `ui-v<version>`. Consumers:
 *   "@texo/ui": "github:webdevike/Texo#ui-v0.5.0"
 *
 * The same run ships @texo/platform at the same version: its TypeScript source as is (Bun runs the CLI, Vite builds
 * the shell, Alchemy bundles the Worker), tests left out, @texo/tokens' source copied in as src/tokens/ (not published
 * on its own), committed to `platform-release` and tagged `platform-v<version>`. Platform apps (`texo init --platform`):
 *   "@texo/platform": "github:webdevike/Texo#platform-v0.5.0"
 *
 * Usage: node packages/ui/release.mts [--dry-run]   (bump packages/ui/package.json first)
 * A dry run commits and tags both trees locally and leaves them in temp dirs; `npm pack` in either makes a tarball
 * an app can install as a `file:` dependency.
 */
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';

const pkgDir = import.meta.dirname;
const root = resolve(pkgDir, '../..');
const dryRun = process.argv.includes('--dry-run');
const BRANCH = 'ui-release';
const PLATFORM_BRANCH = 'platform-release';
const REPO = 'github:webdevike/Texo';

function sh(cmd: string, args: string[], cwd = root) {
  return execFileSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'] })
    .toString()
    .trim();
}

/**
 * `catalog:` and `catalog:<name>` versions from pnpm-workspace.yaml (`catalog:` and `catalogs:`), so the published
 * package.json files have real ranges.
 */
const workspaceYaml = readFileSync(join(root, 'pnpm-workspace.yaml'), 'utf8');
/** The indented body of block `key:` at `indent`, up to the next line at that indent or less. */
const block = (text: string, key: string, indent = '') =>
  text
    .split(new RegExp(`\\n${indent}${key}:\\n`))[1]
    ?.split(new RegExp(`\\n${indent}\\S`))[0] ?? '';
const entries = (body: string): Record<string, string> =>
  Object.fromEntries(
    [...body.matchAll(/^\s+'?([^':]+)'?:\s*(\S+)\s*$/gm)].map(
      ([, name, version]) => [name, version],
    ),
  );
const named = block(workspaceYaml, 'catalogs');
const catalogs: Record<string, Record<string, string>> = {
  '': entries(block(workspaceYaml, 'catalog')),
  ...Object.fromEntries(
    [...named.matchAll(/^ {2}([\w-]+):$/gm)].map(([, name]) => [
      name,
      entries(block(`\n${named}`, name, '  ')),
    ]),
  ),
};
const resolveVersions = (deps: Record<string, string> = {}) =>
  Object.fromEntries(
    Object.entries(deps).map(([name, v]) => {
      const from = /^catalog:(.*)$/.exec(v)?.[1];
      if (from === undefined) return [name, v];
      const version = catalogs[from]?.[name];
      if (!version)
        throw new Error(`${name}: no ${v} entry in pnpm-workspace.yaml`);
      return [name, version];
    }),
  );

const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'));
const tag = `ui-v${pkg.version}`;
const platformTag = `platform-v${pkg.version}`;
const remote = sh('git', ['remote', 'get-url', 'origin']);
const sourceSha = sh('git', ['rev-parse', '--short', 'HEAD']);

for (const t of dryRun ? [] : [tag, platformTag])
  if (sh('git', ['ls-remote', '--tags', remote, t]))
    throw new Error(
      `${t} already exists on ${remote}; bump packages/ui/package.json version first`,
    );

/** A temp git repo for `branch` whose next commit sits on the branch's last release, when there is one. */
function releaseTree(branch: string) {
  const work = mkdtempSync(join(tmpdir(), `texo-${branch}-`));
  sh('git', ['init', '-q', '-b', branch], work);
  try {
    sh('git', ['fetch', '-q', remote, branch], work);
    // The fresh index is empty, so `git add -A` in commitTree stages exactly this release's tree (files dropped since
    // the previous release show as deleted).
    sh('git', ['reset', '-q', '--soft', 'FETCH_HEAD'], work);
  } catch {
    console.log(`${branch} does not exist yet; creating it`);
  }
  return work;
}

function commitTree(work: string, subject: string, releaseTag: string) {
  writeFileSync(join(work, '.gitignore'), 'node_modules\n*.tgz\n');
  sh('git', ['add', '-A'], work);
  sh(
    'git',
    [
      '-c',
      'user.name=texo-release',
      '-c',
      'user.email=texo-release@users.noreply.github.com',
      'commit',
      '-q',
      '-m',
      `${subject} ${pkg.version}\n\nBuilt from ${sourceSha}.`,
    ],
    work,
  );
  sh('git', ['tag', releaseTag], work);
}

console.log(`building @texo/ui ${pkg.version} from ${sourceSha}`);
const bin = (name: string) => join(root, 'node_modules/.bin', name);
rmSync(join(pkgDir, 'dist'), { recursive: true, force: true });
sh(bin('vite'), ['build', '--configLoader', 'runner'], pkgDir);
sh(bin('tsc'), ['-p', 'tsconfig.build.json'], pkgDir);

// Bundle the tokens' declarations and point ui's .d.ts files at them instead of @texo/tokens.
const tokensTypes = join(pkgDir, 'dist/tokens');
sh(
  bin('tsc'),
  [
    '--declaration',
    '--emitDeclarationOnly',
    '--noEmit',
    'false',
    '--skipLibCheck',
    '--strict',
    '--target',
    'es2022',
    '--module',
    'esnext',
    '--moduleResolution',
    'bundler',
    '--jsx',
    'react-jsx',
    '--rootDir',
    join(root, 'packages/tokens/src'),
    '--outDir',
    tokensTypes,
    join(root, 'packages/tokens/src/index.ts'),
    join(root, 'packages/tokens/src/mantine.ts'),
  ],
  tmpdir(),
); // outside any tsconfig.json: tsc refuses file arguments next to one (TS5112)
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) =>
    statSync(join(dir, name)).isDirectory()
      ? walk(join(dir, name))
      : [join(dir, name)],
  );
for (const file of walk(join(pkgDir, 'dist')).filter(
  (f) => f.endsWith('.d.ts') && !f.startsWith(tokensTypes),
)) {
  const rel = (target: string) => {
    const path = relative(resolve(file, '..'), join(tokensTypes, target));
    return path.startsWith('.') ? path : `./${path}`;
  };
  const text = readFileSync(file, 'utf8')
    .replaceAll("'@texo/tokens/mantine'", `'${rel('mantine')}'`)
    .replaceAll("'@texo/tokens'", `'${rel('index')}'`);
  writeFileSync(file, text);
}

// Node-side tools, bundled so consumers need no workspace packages.
const bunBuild = (entry: string, out: string, externals: string[]) =>
  sh('bun', [
    'build',
    entry,
    '--target',
    'node',
    '--format',
    'esm',
    '--outfile',
    join(pkgDir, 'dist', out),
    ...externals.flatMap((e) => ['--external', e]),
  ]);
bunBuild(join(root, 'packages/eslint-plugin/src/index.ts'), 'eslint.js', []);
bunBuild(join(root, 'packages/quality/src/index.ts'), 'quality.js', [
  'playwright',
]);
bunBuild(join(root, 'packages/quality/src/cli.mts'), 'quality-cli.js', [
  'playwright',
]);
bunBuild(join(root, 'packages/cli/src/texo.mts'), 'cli.js', []);
for (const file of ['quality-cli.js', 'cli.js']) {
  const path = join(pkgDir, 'dist', file);
  const text = readFileSync(path, 'utf8').replace(/^#!.*\n/, '');
  writeFileSync(path, `#!/usr/bin/env node\n${text}`);
}

// The AI packages the manifest documents beside @texo/ui, built by their own library builds and copied in
// as subpaths; their imports of @texo/ui and @texo/markdown point at the bundled files.
const AI_PACKAGES = ['markdown', 'ai-elements'];
const aiDependencies: Record<string, string> = {};
for (const name of AI_PACKAGES) {
  const dir = join(root, 'packages', name);
  sh(bin('vite'), ['build', '--configLoader', 'runner'], dir);
  sh(bin('tsc'), ['-p', 'tsconfig.build.json'], dir);
  cpSync(join(dir, 'dist'), join(pkgDir, 'dist', name), { recursive: true });
  const { dependencies: deps = {} } = JSON.parse(
    readFileSync(join(dir, 'package.json'), 'utf8'),
  );
  for (const [dep, version] of Object.entries(deps as Record<string, string>))
    if (!dep.startsWith('@texo/')) aiDependencies[dep] = version;
}
for (const file of AI_PACKAGES.flatMap((name) =>
  walk(join(pkgDir, 'dist', name)),
).filter((f) => /\.(js|d\.ts)$/.test(f))) {
  const rel = (target: string) => {
    const path = relative(resolve(file, '..'), join(pkgDir, 'dist', target));
    return path.startsWith('.') ? path : `./${path}`;
  };
  const text = readFileSync(file, 'utf8').replace(
    /(['"])@texo\/(ui|markdown)\1/g,
    (_, quote: string, name: string) =>
      `${quote}${rel(name === 'ui' ? 'index.js' : 'markdown/index.js')}${quote}`,
  );
  writeFileSync(file, text);
}

sh('bun', ['src/generate.ts', '--check'], join(root, 'packages/manifest'));

const work = releaseTree(BRANCH);
cpSync(join(pkgDir, 'dist'), join(work, 'dist'), { recursive: true });
cpSync(join(pkgDir, 'README.md'), join(work, 'README.md'));
cpSync(join(root, 'CHANGELOG.md'), join(work, 'CHANGELOG.md'));
cpSync(
  join(root, 'packages/manifest/manifest.json'),
  join(work, 'manifest.json'),
);
cpSync(join(root, 'packages/manifest/components'), join(work, 'components'), {
  recursive: true,
});
cpSync(
  join(root, 'packages/tokens/schema.json'),
  join(work, 'tokens.schema.json'),
);

const {
  scripts: _scripts,
  devDependencies: _dev,
  dependencies,
  peerDependencies,
  exports: _exports,
  ...meta
} = pkg;
const published = {
  ...meta,
  files: [
    'dist',
    'manifest.json',
    'components',
    'tokens.schema.json',
    'README.md',
    'CHANGELOG.md',
  ],
  main: './dist/index.js',
  types: './dist/index.d.ts',
  bin: { texo: './dist/cli.js', 'texo-quality': './dist/quality-cli.js' },
  exports: {
    '.': { types: './dist/index.d.ts', default: './dist/index.js' },
    './tanstack-start': {
      types: './dist/tanstack-start/index.d.ts',
      default: './dist/tanstack-start/index.js',
    },
    './tanstack-start/vite': {
      types: './dist/tanstack-start/vite.d.ts',
      default: './dist/tanstack-start/vite.js',
    },
    './next': {
      types: './dist/next/index.d.ts',
      default: './dist/next/index.js',
    },
    './next/config': {
      types: './dist/next/config.d.ts',
      default: './dist/next/config.js',
    },
    './spec': {
      types: './dist/spec/lang.d.ts',
      default: './dist/spec/lang.js',
    },
    './ai-elements': {
      types: './dist/ai-elements/index.d.ts',
      default: './dist/ai-elements/index.js',
    },
    './markdown': {
      types: './dist/markdown/index.d.ts',
      default: './dist/markdown/index.js',
    },
    './eslint': './dist/eslint.js',
    './quality': './dist/quality.js',
    './styles.css': './dist/texo-ui.css',
    './manifest.json': './manifest.json',
    './components/*': './components/*',
    './tokens.schema.json': './tokens.schema.json',
    './package.json': './package.json',
  },
  // Workspace packages are bundled; the self-hosted fonts and the markdown pipeline stay real dependencies.
  dependencies: {
    ...Object.fromEntries(
      Object.entries(dependencies as Record<string, string>).filter(
        ([name]) => !name.startsWith('@texo/'),
      ),
    ),
    ...resolveVersions(aiDependencies),
  },
  peerDependencies: {
    ...resolveVersions(peerDependencies),
    oxlint: '>=1.98',
    playwright: '>=1.50',
  },
  peerDependenciesMeta: {
    ...pkg.peerDependenciesMeta,
    oxlint: { optional: true },
    playwright: { optional: true },
  },
};
writeFileSync(
  join(work, 'package.json'),
  JSON.stringify(published, null, 2) + '\n',
);
commitTree(work, '@texo/ui', tag);

// @texo/platform: src/ as is, without tests.
console.log(`packaging @texo/platform ${pkg.version}`);
const platformDir = join(root, 'apps/platform');
const platformPkg = JSON.parse(
  readFileSync(join(platformDir, 'package.json'), 'utf8'),
);
const platformWork = releaseTree(PLATFORM_BRANCH);
const notTest = (path: string) => !/\.test\.tsx?$/.test(path);
const platformSrc = join(platformWork, 'src');
cpSync(join(platformDir, 'src'), platformSrc, {
  recursive: true,
  filter: notTest,
});
// @texo/tokens is not published on its own: its source ships as src/tokens/ and the platform imports it by path.
const tokensDir = join(platformSrc, 'tokens');
cpSync(join(root, 'packages/tokens/src'), tokensDir, {
  recursive: true,
  filter: notTest,
});
for (const file of walk(platformSrc).filter(
  (f) => /\.tsx?$/.test(f) && !f.startsWith(tokensDir),
)) {
  const text = readFileSync(file, 'utf8');
  const rel = relative(dirname(file), tokensDir);
  const tokens = rel.startsWith('.') ? rel : `./${rel}`;
  const rewritten = text.replace(
    /(['"])@texo\/tokens(\/mantine)?\1/g,
    (_, quote: string, sub?: string) =>
      `${quote}${tokens}/${sub ? 'mantine' : 'index'}${quote}`,
  );
  // Any other workspace package would be missing from the installed artifact (gen.ts writes @texo/platform imports).
  const stray = /\bfrom\s+['"](@texo\/(?!(?:ui|platform)['"/])[^'"]+)['"]/.exec(
    rewritten,
  );
  if (stray)
    throw new Error(
      `${relative(platformWork, file)} imports ${stray[1]}, which @texo/platform does not ship`,
    );
  if (rewritten !== text) writeFileSync(file, rewritten);
}
cpSync(join(platformDir, 'README.md'), join(platformWork, 'README.md'));
cpSync(join(root, 'CHANGELOG.md'), join(platformWork, 'CHANGELOG.md'));

const platformDeps = platformPkg.dependencies as Record<string, string>;
const workspaceDeps = Object.keys(platformDeps).filter(
  (name) =>
    name.startsWith('@texo/') && !['@texo/ui', '@texo/tokens'].includes(name),
);
if (workspaceDeps.length)
  throw new Error(
    `@texo/platform depends on ${workspaceDeps.join(', ')}: ship it in the artifact (like @texo/tokens) first`,
  );
const platformPublished = {
  name: platformPkg.name,
  version: pkg.version,
  description: platformPkg.description,
  license: pkg.license,
  repository: { ...pkg.repository, directory: 'apps/platform' },
  type: 'module',
  files: ['src', 'README.md', 'CHANGELOG.md'],
  exports: platformPkg.exports,
  dependencies: {
    ...resolveVersions(
      Object.fromEntries(
        Object.entries(platformDeps).filter(
          ([name]) => !name.startsWith('@texo/'),
        ),
      ),
    ),
    // The same release of @texo/ui (an app installs the same spec, so npm keeps one copy).
    '@texo/ui': `${REPO}#${tag}`,
  },
};
writeFileSync(
  join(platformWork, 'package.json'),
  JSON.stringify(platformPublished, null, 2) + '\n',
);
commitTree(platformWork, '@texo/platform', platformTag);

if (dryRun) {
  console.log(
    `dry run: would push ${BRANCH} and ${tag}, ${PLATFORM_BRANCH} and ${platformTag} to ${remote}; trees left at\n  @texo/ui        ${work}\n  @texo/platform  ${platformWork}`,
  );
} else {
  for (const [dir, branch, t] of [
    [work, BRANCH, tag],
    [platformWork, PLATFORM_BRANCH, platformTag],
  ]) {
    sh(
      'git',
      ['push', '-q', remote, `HEAD:refs/heads/${branch}`, `refs/tags/${t}`],
      dir,
    );
    rmSync(dir, { recursive: true, force: true });
  }
  console.log(
    `pushed ${BRANCH}, ${tag}, ${PLATFORM_BRANCH} and ${platformTag}. Consumers: "@texo/ui": "${REPO}#${tag}", "@texo/platform": "${REPO}#${platformTag}"`,
  );
}
