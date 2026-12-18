// `texo build`, run with cwd = the app: Vite build of the platform shell plus one entry per user,
// /u/<id>.js = base/ pages (and the Assistant chat page) overlaid with users/<id>/ pages and theme tokens. The shell
// bundles base/Assistant.tsx as the fallback chat. Layer modules (base/, users/) may import only the allowlist and
// pass the guard and an AST scan of the compiled code, or the build fails.
// Every build is kept in builds/<id>/ (local, content-addressed) and shipped under dist/v/<id>/ for History.
import { build, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { parse } from 'acorn'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { TexoAppConfig } from './app'
import { assistantPage } from './assistant'
import { createGuard, type Guard } from './guard'

const shellDir = fileURLToPath(new URL('./shell', import.meta.url))
const runtime = ['react/jsx-runtime', 'react/jsx-dev-runtime'] // injected by the JSX transform
const banned = new Set(`window self globalThis top parent frames opener document location navigator
 localStorage sessionStorage indexedDB caches cookieStore fetch XMLHttpRequest WebSocket EventSource Worker SharedWorker
 BroadcastChannel postMessage importScripts eval Function constructor __proto__ prototype __defineGetter__ __defineSetter__
 __lookupGetter__ getPrototypeOf setPrototypeOf Reflect Proxy innerHTML outerHTML dangerouslySetInnerHTML
 ownerDocument defaultView getRootNode WebAssembly SharedArrayBuffer require process`.split(/\s+/))
const bannedTags = new Set(['script', 'iframe', 'object', 'embed', 'link', 'meta', 'base'])
const fail = (file: string, msg: string): never => { throw Error(`Layer guard: ${msg} in ${file.startsWith(process.cwd()) ? file.slice(process.cwd().length + 1) : file}`) }

/** The few ESTree fields the scan reads, on any acorn node. */
type Node = {
  type: string, name?: string, value?: unknown, source?: Node, specifiers?: { local: Node }[], callee?: Node, arguments?: Node[]
}
function walk(node: Node, fn: (n: Node) => void) {
  fn(node)
  for (const value of Object.values(node) as unknown[])
    for (const child of Array.isArray(value) ? value : [value])
      if (child && typeof child === 'object' && 'type' in child && typeof child.type === 'string') walk(child as Node, fn)
}
/** Scan transformed layer JS (JSX already compiled). */
export function scan(code: string, file: string) {
  const jsx = new Set<string>()
  // acorn's Program is an ESTree node; Node above names only the fields read here.
  const program: Node = parse(code, { ecmaVersion: 'latest', sourceType: 'module' })
  walk(program, node => {
    if (node.type === 'ImportDeclaration' && runtime.includes(String(node.source?.value)))
      for (const s of node.specifiers ?? []) jsx.add(String(s.local.name))
    if (node.type === 'Identifier' && banned.has(String(node.name))) fail(file, `"${node.name}" is not allowed`)
    if (node.type === 'Literal' && typeof node.value === 'string' && banned.has(node.value)) fail(file, `"${node.value}" is not allowed`)
    if (node.type === 'ImportExpression' || node.type === 'MetaProperty') fail(file, 'import() and import.meta are not allowed')
    const tag = node.arguments?.[0]
    if (node.type === 'CallExpression' && node.callee?.type === 'Identifier' && jsx.has(String(node.callee.name))
      && tag?.type === 'Literal' && bannedTags.has(String(tag.value).toLowerCase()))
      fail(file, `<${tag.value}> is not allowed`)
  })
}
const strip = (id: string) => id.split('?')[0]!

/** One virtual entry per user: the user's page if present, else base/; themes merge base then user. */
function entrySource(app: TexoAppConfig, guard: Guard, user: string) {
  const pick = (file: string) => existsSync(`${guard.layerDir(user)}/${file}`) ? resolve(guard.layerDir(user), file) : resolve('base', file)
  const themes = ['base/theme.json', `${guard.layerDir(user)}/theme.json`].filter(existsSync).map(f => resolve(f))
  const ids = app.pages.map((_, i) => 'page' + i)
  const themeList = `[${themes.map((_, i) => 'theme' + i).join(', ')}]`
  return [
    `import { mountAssistant, mountLayer } from ${JSON.stringify(resolve(shellDir, 'layer.tsx'))}`,
    ...app.pages.map((p, i) => `import ${ids[i]} from ${JSON.stringify(pick(p + '.tsx'))}`),
    `import Assistant from ${JSON.stringify(pick(assistantPage + '.tsx'))}`,
    ...themes.map((t, i) => `import theme${i} from ${JSON.stringify(t)}`),
    `export const mount = (el, ctx) => mountLayer(el, ctx, {${app.pages.map((p, i) => `${JSON.stringify(p)}: ${ids[i]}`).join(', ')}}, ${themeList})`,
    `export const assistant = (el, ctx) => mountAssistant(el, ctx, Assistant, ${themeList})`,
    `const stylesheet = ${JSON.stringify(stylesheetMark)}`,
    'export const styles = new URL(stylesheet, import.meta.url).href'
  ].join('\n')
}
/** Replaced after the build by the path of the build's one stylesheet, relative to /u/. */
const stylesheetMark = '__TEXO_STYLESHEET__'

function layerGuard(app: TexoAppConfig, guard: Guard): Plugin {
  const layerRoots = [resolve('base') + '/', resolve('users') + '/']
  const inLayer = (file: string) => layerRoots.some(r => file.startsWith(r))
  const pageFile = new RegExp(`/(${[...app.pages, assistantPage].join('|')})\\.tsx$`)
  return {
    name: 'texo-layer-guard',
    resolveId: {
      order: 'pre', handler(source, importer) {
        if (source.startsWith('layer:')) return '\0' + source
        if (source === 'texo:app') return resolve('texo.app.ts')
        if (source === 'texo:assistant') return resolve('base', assistantPage + '.tsx') // the shell's fallback chat
        if (source === app.apiModule) return resolve('api.gen.ts') // the generated client
        if (importer && inLayer(strip(importer)) && !guard.allowedImports.includes(source) && !runtime.includes(source))
          fail(strip(importer), `import "${source}" is not allowed`)
        return null
      }
    },
    load(id) { return id.startsWith('\0layer:') ? entrySource(app, guard, id.slice(7)) : null },
    transformIndexHtml(html) { return html.replace('<title>Texo</title>', `<title>${app.title.replace(/[<&]/g, '')}</title>`) },
    transform: {
      order: 'post', handler(code, id) {
        const file = strip(id)
        if (!inLayer(file)) return null
        if (file.endsWith('.json')) { guard.checkTheme(file.slice(process.cwd().length + 1), readFileSync(file, 'utf8')); return null }
        if (!pageFile.test(file)) fail(file, 'only page .tsx files and theme.json can be modules')
        guard.checkSource(file, readFileSync(file, 'utf8'))
        scan(code, file)
        return null
      }
    }
  }
}

export const buildId = (app: TexoAppConfig) =>
  createHash('sha256').update(Object.keys(app.users).map(u => readFileSync(`dist/u/${u}.js`, 'utf8')).join('\0')).digest('hex').slice(0, 12)

export async function buildLayers(app: TexoAppConfig) {
  const guard = createGuard(app)
  await build({
    configFile: false, root: shellDir, logLevel: 'warn', plugins: [react(), layerGuard(app, guard)],
    resolve: { dedupe: ['react', 'react-dom', '@mantine/core', '@mantine/hooks'] },
    build: {
      outDir: resolve('dist'), emptyOutDir: true, modulePreload: { polyfill: false }, chunkSizeWarningLimit: 5000, cssCodeSplit: false,
      rolldownOptions: {
        input: { index: resolve(shellDir, 'index.html'), ...Object.fromEntries(Object.keys(app.users).map(u => ['u/' + u, 'layer:' + u])) },
        preserveEntrySignatures: 'exports-only',
        output: { entryFileNames: chunk => chunk.name.startsWith('u/') ? '[name].js' : 'assets/[name]-[hash].js' }
      }
    }
  })
  // All CSS is one stylesheet, linked by the shell's index.html. Each layer module exports the URL of its own build's
  // stylesheet, so the shell can style a preview or a kept build that uses components the current build does not.
  const stylesheet = '../assets/' + readdirSync('dist/assets').find(f => f.endsWith('.css'))! // the shell's Mantine CSS at least
  for (const user of Object.keys(app.users)) {
    const file = `dist/u/${user}.js`
    writeFileSync(file, readFileSync(file, 'utf8').replace(stylesheetMark, stylesheet))
  }
  const id = buildId(app), keep = 'builds/' + id
  if (!existsSync(keep)) {
    cpSync('dist/u', keep + '/u', { recursive: true })
    cpSync('dist/assets', keep + '/assets', { recursive: true })
  }
  for (const kept of readdirSync('builds')) cpSync('builds/' + kept, 'dist/v/' + kept, { recursive: true })
  const overrides = Object.fromEntries(Object.keys(app.users).map(u => [u, app.pages.filter(p => existsSync(`${guard.layerDir(u)}/${p}.tsx`))]))
  writeFileSync('dist/layers.json', JSON.stringify({ build: id, overrides }))
  return id
}
