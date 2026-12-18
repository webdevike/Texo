/**
 * Gzipped size of a minimal consumer bundle, measured the way vercel/streamdown measures its own
 * (scripts/bundle-size.js: esbuild, bundle + minify, ESM, fonts and CSS as empty, gzip).
 * Run: `pnpm --filter @texo/markdown size`.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const here = import.meta.dirname;
const work = mkdtempSync(join(tmpdir(), 'texo-markdown-size-'));
const loader = {
  '.woff2': 'empty',
  '.woff': 'empty',
  '.ttf': 'empty',
  '.css': 'empty',
} as const;

async function measure(name: string, source: string, external: string[]) {
  const file = name.replace(/\W+/g, '-');
  const entry = join(work, `${file}.tsx`);
  writeFileSync(entry, source);
  const outfile = join(work, `${file}.js`);
  await build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    format: 'esm',
    outfile,
    external,
    loader,
    jsx: 'automatic',
    nodePaths: [join(here, '../node_modules')],
    logLevel: 'silent',
  });
  const code = readFileSync(outfile);
  return { name, minified: code.length, gzipped: gzipSync(code).length };
}

const streamdownDir = dirname(
  dirname(fileURLToPath(import.meta.resolve('streamdown'))),
);
const streamdownExternal = [
  'react',
  'react-dom',
  'shiki',
  'mermaid',
  'katex',
  'rehype-katex',
  'remark-math',
];
// Peers a Texo app already has: React, Mantine (through @texo/ui) and the Tabler icons.
const texoPeers = [
  'react',
  'react-dom',
  '@texo/ui',
  '@mantine/*',
  '@tabler/icons-react',
];
const ours = `import { TexoStreamingMarkdown } from '${join(here, '../src/index.ts')}';\nexport default TexoStreamingMarkdown;\n`;

const results = [
  await measure(
    'streamdown core (dist/index.js, as in its bundle-size.js)',
    `export * from '${join(streamdownDir, 'dist/index.js')}';`,
    streamdownExternal,
  ),
  await measure(
    'streamdown/core entry (no raw HTML)',
    `export * from '${join(streamdownDir, 'dist/core.js')}';`,
    streamdownExternal,
  ),
  await measure('@texo/markdown, Texo peers external', ours, texoPeers),
  await measure('@texo/markdown, only React external', ours, [
    'react',
    'react-dom',
  ]),
];
rmSync(work, { recursive: true, force: true });
const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;
for (const r of results)
  console.log(
    `${r.name.padEnd(60)} ${kb(r.minified).padStart(10)} min ${kb(r.gzipped).padStart(10)} gzip`,
  );
