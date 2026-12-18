// Layer checks shared by the watcher and the build (build.ts adds the scan of compiled code; the Vite build is the
// authority). Users write only inside users/<id>/; base/ changes only by Promote or a dev commit.
import ts from 'typescript'
import { parseTokens, type TexoTokens } from '@texo/tokens'
import { isUser, type TexoAppConfig } from './app'
import { assistantPage } from './assistant'

export const mantineImports = [
  '@mantine/core', '@mantine/hooks', '@mantine/charts', '@mantine/dates', '@mantine/notifications', '@mantine/modals',
  '@mantine/spotlight', '@mantine/dropzone', '@mantine/carousel', '@mantine/form'
]
/** Data calls and the index of their query argument. */
const queryArg: Record<string, number> = { useRows: 1, fetchRows: 1, useSum: 2, fetchSum: 2 }

function visit(node: ts.Node, fn: (n: ts.Node) => void) {
  fn(node)
  ts.forEachChild(node, child => visit(child, fn))
}
const calleeName = (call: ts.CallExpression) =>
  ts.isIdentifier(call.expression) ? call.expression.text : ts.isPropertyAccessExpression(call.expression) ? call.expression.name.text : ''
/** An identifier read as a value (not a property name or a declaration's own name). */
function isValueRef(id: ts.Identifier) {
  const p = id.parent
  if (ts.isPropertyAccessExpression(p) && p.name === id) return false
  if ((ts.isPropertyAssignment(p) || ts.isBindingElement(p) || ts.isVariableDeclaration(p) || ts.isParameter(p)) && p.name === id) return false
  return !ts.isJsxAttribute(p)
}
function bindingNames(name: ts.BindingName): string[] {
  if (ts.isIdentifier(name)) return [name.text]
  return name.elements.flatMap(e => ts.isBindingElement(e) ? bindingNames(e.name) : [])
}
const stringText = (n: ts.Node) =>
  ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n) || ts.isJsxText(n) ? n.text : null

export interface Guard {
  /** Import specifiers a layer page may use. */
  allowedImports: string[]
  /** `base` or `users/<id>` */
  layerDir(layer: string): string
  layerFiles(layer: string): string[]
  /** Throws unless every path is one of the layer's files. */
  checkPaths(paths: string[], layer: string): void
  /** Parses a theme file as Texo tokens; throws with parseTokens' messages. */
  checkTheme(path: string, source: string): TexoTokens
  /** Throws on a refused page or theme; returns the source. */
  checkSource(path: string, source: string): string
  /** Problems that keep a page from being the team default; empty = viewer-neutral. */
  checkViewerNeutral(source: string, author: string): string[]
}

export function createGuard(app: TexoAppConfig): Guard {
  const allowedImports = [...mantineImports, '@texo/ui', '@texo/ai-elements', '@texo/markdown', '@tabler/icons-react', app.apiModule]
  const layerDir = (layer: string) => layer === 'base' ? 'base' : 'users/' + layer
  /** Every file a layer may contain: the pages, the Ask AI chat page, the theme and notes. */
  function layerFiles(layer: string) {
    if (layer !== 'base' && !isUser(app, layer)) throw Error('Unknown layer ' + layer)
    const dir = layerDir(layer)
    return [...app.pages, assistantPage].map(p => `${dir}/${p}.tsx`).concat(`${dir}/theme.json`, `${dir}/CONTEXT.md`)
  }
  function checkPaths(paths: string[], layer: string) {
    const allowed = layerFiles(layer)
    const bad = paths.filter(p => !allowed.includes(p))
    if (!paths.length || bad.length) throw Error(`Layer guard: refused diff outside ${layerDir(layer)}/: ${bad.join(', ') || 'empty'}`)
  }
  /** A theme file must be Texo tokens; the error lists what parseTokens refused. */
  function checkTheme(path: string, source: string): TexoTokens {
    let json: unknown
    try { json = JSON.parse(source) } catch { throw Error(`Layer guard: ${path} is not valid JSON`) }
    const result = parseTokens(json)
    if (!result.ok) throw Error(`Layer guard: ${path}: ${result.errors.join(' ')}`)
    return result.tokens
  }
  function checkSource(path: string, source: string) {
    if (source.length > 60000) throw Error('Layer guard: file over 60 kB')
    if (path.endsWith('.json')) { checkTheme(path, source); return source }
    if (!path.endsWith('.tsx')) return source
    if (!/export default function \w+\s*\(/.test(source)) throw Error(`Layer guard: ${path} needs export default function`)
    for (const [, spec] of source.matchAll(/\b(?:from|import)\s*['"]([^'"]*)['"]/g))
      if (!allowedImports.includes(spec!)) throw Error(`Layer guard: import "${spec}" is not allowed`)
    if (/\bimport\s*[(.]|\brequire\s*\(/.test(source)) throw Error('Layer guard: dynamic import, import.meta and require are not allowed')
    if (/dangerouslySetInnerHTML|<\s*(script|iframe|object|embed|link|meta|base)\b/i.test(source)) throw Error('Layer guard: raw HTML injection and script/frame tags are not allowed')
    return source
  }

  /**
   * Whether a page shows each viewer their own data, so it can be the team default. Problems (empty = neutral):
   * a data query (useRows/useSum/fetchRows/fetchSum) filtering on a value derived from useMe() (directly or through
   * consts) or on any user's name or id, and the author's name written into the page.
   */
  function checkViewerNeutral(source: string, author: string): string[] {
    const file = ts.createSourceFile('page.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const line = (n: ts.Node) => file.getLineAndCharacterOfPosition(n.getStart(file)).line + 1
    const userWords = new Set(Object.entries(app.users).flatMap(([id, u]) => [id.toLowerCase(), u.name.toLowerCase()]))
    const tainted = new Map<string, string>() // const name -> where its value comes from
    const decls: ts.VariableDeclaration[] = []
    visit(file, n => { if (ts.isVariableDeclaration(n) && n.initializer) decls.push(n) })

    /**
     * Why `n` depends on the signed-in user, or null. Rows a data call returns are not followed: a filtered call is
     * reported at the call itself.
     */
    function taint(n: ts.Node): string | null {
      if (ts.isCallExpression(n) && calleeName(n) === 'useMe') return 'useMe()'
      if (ts.isCallExpression(n) && calleeName(n) in queryArg) return null
      if (ts.isStringLiteralLike(n) && userWords.has(n.text.trim().toLowerCase())) return `the user name ${JSON.stringify(n.text)}`
      if (ts.isIdentifier(n) && tainted.has(n.text) && isValueRef(n)) return tainted.get(n.text)!
      return ts.forEachChild(n, taint) ?? null
    }
    for (let changed = true; changed;) {
      changed = false
      for (const d of decls) {
        const why = taint(d.initializer!)
        if (!why) continue
        for (const name of bindingNames(d.name)) if (!tainted.has(name)) { tainted.set(name, why); changed = true }
      }
    }

    const problems: string[] = []
    const objectOf = (arg: ts.Expression) => {
      if (ts.isObjectLiteralExpression(arg)) return arg
      const d = ts.isIdentifier(arg) ? decls.find(d => ts.isIdentifier(d.name) && d.name.text === arg.text) : undefined
      return d?.initializer && ts.isObjectLiteralExpression(d.initializer) ? d.initializer : null
    }
    visit(file, n => {
      if (!ts.isCallExpression(n) || !(calleeName(n) in queryArg)) return
      const arg = n.arguments[queryArg[calleeName(n)]!]
      if (!arg) return
      const call = `${calleeName(n)}(${n.arguments[0]?.getText(file) ?? ''}, …)`
      const object = objectOf(arg)
      const parts = object
        ? object.properties.map(p => ({
            key: p.name && !ts.isComputedPropertyName(p.name) ? p.name.getText(file) : '...',
            value: ts.isPropertyAssignment(p) ? p.initializer : ts.isShorthandPropertyAssignment(p) ? p.name : ts.isSpreadAssignment(p) ? p.expression : p
          }))
        : [{ key: 'query', value: arg as ts.Node }]
      for (const { key, value } of parts) {
        const why = taint(value)
        if (why) problems.push(`line ${line(value)}: ${call} filters "${key}" by the signed-in user (from ${why}); use {mine: true} so each viewer gets their own scope`)
      }
    })

    const name = app.users[author]?.name ?? author
    const word = new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`)
    visit(file, n => {
      const text = stringText(n)
      if (text !== null && (word.test(text) || text.trim().toLowerCase() === author.toLowerCase()))
        problems.push(`line ${line(n)}: the author's name "${name}" is written into the page; describe the viewer with useMe() (me.scopeLabel) instead`)
    })
    return problems
  }

  return { allowedImports, layerDir, layerFiles, checkPaths, checkTheme, checkSource, checkViewerNeutral }
}
