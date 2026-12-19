// `texo build`, run with cwd = the app: Vite build of the platform shell plus one entry per user,
// /u/<id>.js = the routes of the user's pages (base/pages.json merged with users/<id>/pages.json, each page from
// users/<id>/ when present, else base/), the Assistant chat page and the merged theme tokens. The shell bundles
// base/Assistant.tsx as the fallback chat. Layer modules (base/, users/) may only be the pages a pages.json names, the
// chat page and theme.json; they import only the allowlist and pass the guard and an AST scan of the compiled code,
// and a page on a route with parameters reads only in the viewer's scope, or the build fails.
// Every build is kept in builds/<id>/ (local, content-addressed) and shipped under dist/v/<id>/ for History.
import { build, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { parse } from 'acorn';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { TexoAppConfig } from './app';
import { assistantPage } from './assistant';
import { createGuard, type Guard } from './guard';
import { hasParams } from './pages';

/** `dist/layers.json` `overrides`: per user, the pages in their own layer. */
export type Overrides = Record<string, { file: string; title: string }[]>;

const shellDir = fileURLToPath(new URL('./shell', import.meta.url));
const runtime = ['react/jsx-runtime', 'react/jsx-dev-runtime']; // injected by the JSX transform
/** Names a layer may not use anywhere: as an identifier, a property or object key, or a string (layer-guide.md). */
export const bannedNames = new Set(
  `window self globalThis top parent frames opener document location navigator
 localStorage sessionStorage indexedDB caches cookieStore fetch XMLHttpRequest WebSocket EventSource Worker SharedWorker
 BroadcastChannel postMessage importScripts eval Function constructor __proto__ prototype __defineGetter__ __defineSetter__
 __lookupGetter__ getPrototypeOf setPrototypeOf Reflect Proxy innerHTML outerHTML dangerouslySetInnerHTML
 ownerDocument defaultView getRootNode WebAssembly SharedArrayBuffer require process`.split(
    /\s+/,
  ),
);
const bannedTags = new Set([
  'script',
  'iframe',
  'object',
  'embed',
  'link',
  'meta',
  'base',
]);
const fail = (file: string, msg: string): never => {
  throw Error(
    `Layer guard: ${msg} in ${file.startsWith(process.cwd()) ? file.slice(process.cwd().length + 1) : file}`,
  );
};

/** The few ESTree fields the scan reads, on any acorn node. */
type Node = {
  type: string;
  name?: string;
  value?: unknown;
  source?: Node;
  specifiers?: { local: Node }[];
  callee?: Node;
  arguments?: Node[];
};
function walk(node: Node, fn: (n: Node) => void) {
  fn(node);
  for (const value of Object.values(node) as unknown[])
    for (const child of Array.isArray(value) ? value : [value])
      if (
        child &&
        typeof child === 'object' &&
        'type' in child &&
        typeof child.type === 'string'
      )
        walk(child as Node, fn);
}
/** Scan transformed layer JS (JSX already compiled). */
export function scan(code: string, file: string) {
  const jsx = new Set<string>();
  // acorn's Program is an ESTree node; Node above names only the fields read here.
  const program: Node = parse(code, {
    ecmaVersion: 'latest',
    sourceType: 'module',
  });
  walk(program, (node) => {
    if (
      node.type === 'ImportDeclaration' &&
      runtime.includes(String(node.source?.value))
    )
      for (const s of node.specifiers ?? []) jsx.add(String(s.local.name));
    if (node.type === 'Identifier' && bannedNames.has(String(node.name)))
      fail(file, `"${node.name}" is not allowed`);
    if (
      node.type === 'Literal' &&
      typeof node.value === 'string' &&
      bannedNames.has(node.value)
    )
      fail(file, `"${node.value}" is not allowed`);
    if (node.type === 'ImportExpression' || node.type === 'MetaProperty')
      fail(file, 'import() and import.meta are not allowed');
    const tag = node.arguments?.[0];
    if (
      node.type === 'CallExpression' &&
      node.callee?.type === 'Identifier' &&
      jsx.has(String(node.callee.name)) &&
      tag?.type === 'Literal' &&
      bannedTags.has(String(tag.value).toLowerCase())
    )
      fail(file, `<${tag.value}> is not allowed`);
  });
}
const strip = (id: string) => id.split('?')[0]!;

/** The module a layer uses for `file`: the user's own if present, else base/. */
const pick = (guard: Guard, layer: string, file: string) =>
  existsSync(`${guard.layerDir(layer)}/${file}.tsx`)
    ? resolve(guard.layerDir(layer), file + '.tsx')
    : resolve('base', file + '.tsx');

/** One virtual entry per user: the user's routes and chat page; themes merge base then user. */
function entrySource(guard: Guard, user: string) {
  const pages = guard.pages(user);
  const themes = ['base/theme.json', `${guard.layerDir(user)}/theme.json`]
    .filter(existsSync)
    .map((f) => resolve(f));
  const themeList = `[${themes.map((_, i) => 'theme' + i).join(', ')}]`;
  return [
    `import { layerTokens, mountAssistant, mountLayer } from ${JSON.stringify(resolve(shellDir, 'layer.tsx'))}`,
    ...pages.map(
      (p, i) =>
        `import page${i} from ${JSON.stringify(pick(guard, user, p.file))}`,
    ),
    `import Assistant from ${JSON.stringify(pick(guard, user, assistantPage))}`,
    ...themes.map((t, i) => `import theme${i} from ${JSON.stringify(t)}`),
    `export const pages = ${JSON.stringify(pages.map(({ path, title, nav, icon }) => ({ path, title, nav, icon })))}`,
    `export const mount = (el, ctx) => mountLayer(el, ctx, [${pages.map((_, i) => `{ ...pages[${i}], Page: page${i} }`).join(', ')}], ${themeList})`,
    `export const assistant = (el, ctx) => mountAssistant(el, ctx, Assistant, ${themeList})`,
    `export const tokens = layerTokens(${themeList})`,
    `const stylesheet = ${JSON.stringify(stylesheetMark)}`,
    'export const styles = new URL(stylesheet, import.meta.url).href',
  ].join('\n');
}
/** Replaced after the build by the path of the build's one stylesheet, relative to /u/. */
const stylesheetMark = '__TEXO_STYLESHEET__';

function layerGuard(app: TexoAppConfig, guard: Guard): Plugin {
  const layerRoots = [resolve('base') + '/', resolve('users') + '/'];
  const inLayer = (file: string) => layerRoots.some((r) => file.startsWith(r));
  // The modules a layer may have: each layer's pages and chat page; `scoped`: pages served on a route with parameters.
  const modules = new Set<string>(),
    scoped = new Set<string>();
  for (const layer of ['base', ...Object.keys(app.users)]) {
    modules.add(pick(guard, layer, assistantPage));
    for (const p of guard.pages(layer)) {
      modules.add(pick(guard, layer, p.file));
      if (hasParams(p.path)) scoped.add(pick(guard, layer, p.file));
    }
  }
  return {
    name: 'texo-layer-guard',
    resolveId: {
      order: 'pre',
      handler(source, importer) {
        if (source.startsWith('layer:')) return '\0' + source;
        if (source === 'texo:app') return resolve('texo.app.ts');
        if (source === 'texo:assistant')
          return resolve('base', assistantPage + '.tsx'); // the shell's fallback chat
        if (source === app.apiModule) return resolve('api.gen.ts'); // the generated client
        if (
          importer &&
          inLayer(strip(importer)) &&
          !guard.allowedImports.includes(source) &&
          !runtime.includes(source)
        )
          fail(strip(importer), `import "${source}" is not allowed`);
        return null;
      },
    },
    load(id) {
      return id.startsWith('\0layer:') ? entrySource(guard, id.slice(7)) : null;
    },
    transformIndexHtml(html) {
      return html.replace(
        '<title>Texo</title>',
        `<title>${app.title.replace(/[<&]/g, '')}</title>`,
      );
    },
    transform: {
      order: 'post',
      handler(code, id) {
        const file = strip(id);
        if (!inLayer(file)) return null;
        if (file.endsWith('.json')) {
          guard.checkTheme(
            file.slice(process.cwd().length + 1),
            readFileSync(file, 'utf8'),
          );
          return null;
        }
        if (!modules.has(file))
          fail(
            file,
            'only the pages a pages.json names, Assistant.tsx and theme.json can be modules',
          );
        const source = readFileSync(file, 'utf8');
        guard.checkSource(file, source);
        if (scoped.has(file))
          for (const problem of guard.checkScoped(source)) fail(file, problem);
        scan(code, file);
        return null;
      },
    },
  };
}

/**
 * Outside this repo `@texo/ai-elements` and `@texo/markdown` ship inside the @texo/ui release as its subpaths
 * (`@texo/ui/ai-elements`); layer pages keep importing them by their own names. The subpath wins when @texo/ui has it
 * (an app's tsconfig `paths` may point the bare name at the subpath's .d.ts, which Vite would otherwise follow).
 */
const releasedSubpaths: Plugin = {
  name: 'texo-released-subpaths',
  resolveId: {
    order: 'pre',
    async handler(source, importer) {
      if (source !== '@texo/ai-elements' && source !== '@texo/markdown')
        return null;
      // Resolved from the app's root (not the layer page, whose imports the layer guard checks by name).
      const root = resolve('texo.app.ts'),
        subpath = './' + source.slice(6);
      const ui = await this.resolve('@texo/ui/package.json', root, {
        skipSelf: true,
      });
      const exports: unknown =
        ui && JSON.parse(readFileSync(ui.id, 'utf8')).exports;
      return exports && typeof exports === 'object' && subpath in exports
        ? this.resolve('@texo/ui' + subpath.slice(1), root, { skipSelf: true })
        : this.resolve(source, importer, { skipSelf: true });
    },
  },
};

/** The id of the build in `outDir`: a hash of every user's layer module. */
export const buildId = (app: TexoAppConfig, outDir = 'dist') =>
  createHash('sha256')
    .update(
      Object.keys(app.users)
        .map((u) => readFileSync(`${outDir}/u/${u}.js`, 'utf8'))
        .join('\0'),
    )
    .digest('hex')
    .slice(0, 12);

export type BuildOptions = {
  /** Where the build goes (default `dist`, what a stage serves). */
  outDir?: string;
  /** Copy every kept build into `<outDir>/v/` for History (default true; the local stage serves builds/ directly). */
  versions?: boolean;
};

export async function buildLayers(
  app: TexoAppConfig,
  { outDir = 'dist', versions = true }: BuildOptions = {},
) {
  const guard = createGuard(app);
  await build({
    configFile: false,
    root: shellDir,
    logLevel: 'warn',
    plugins: [react(), releasedSubpaths, layerGuard(app, guard)],
    resolve: {
      dedupe: ['react', 'react-dom', '@mantine/core', '@mantine/hooks'],
    },
    build: {
      outDir: resolve(outDir),
      emptyOutDir: true,
      modulePreload: { polyfill: false },
      chunkSizeWarningLimit: 5000,
      cssCodeSplit: false,
      rolldownOptions: {
        input: {
          index: resolve(shellDir, 'index.html'),
          ...Object.fromEntries(
            Object.keys(app.users).map((u) => ['u/' + u, 'layer:' + u]),
          ),
        },
        preserveEntrySignatures: 'exports-only',
        output: {
          entryFileNames: (chunk) =>
            chunk.name.startsWith('u/')
              ? '[name].js'
              : 'assets/[name]-[hash].js',
        },
      },
    },
  });
  // All CSS is one stylesheet, linked by the shell's index.html. Each layer module exports the URL of its own build's
  // stylesheet, so the shell can style a preview or a kept build that uses components the current build does not.
  const stylesheet =
    '../assets/' +
    readdirSync(`${outDir}/assets`).find((f) => f.endsWith('.css'))!; // the shell's Mantine CSS at least
  for (const user of Object.keys(app.users)) {
    const file = `${outDir}/u/${user}.js`;
    writeFileSync(
      file,
      readFileSync(file, 'utf8').replace(stylesheetMark, stylesheet),
    );
  }
  const id = buildId(app, outDir),
    keep = 'builds/' + id;
  if (!existsSync(keep)) {
    cpSync(`${outDir}/u`, keep + '/u', { recursive: true });
    cpSync(`${outDir}/assets`, keep + '/assets', { recursive: true });
  }
  if (versions)
    for (const kept of readdirSync('builds'))
      cpSync('builds/' + kept, `${outDir}/v/` + kept, { recursive: true });
  // Each user's own pages (the ones Promote can make the team default).
  const overrides: Overrides = Object.fromEntries(
    Object.keys(app.users).map((u) => [
      u,
      guard
        .pages(u)
        .filter((p) => existsSync(`${guard.layerDir(u)}/${p.file}.tsx`))
        .map(({ file, title }) => ({ file, title })),
    ]),
  );
  writeFileSync(
    `${outDir}/layers.json`,
    JSON.stringify({ build: id, overrides }),
  );
  return id;
}
