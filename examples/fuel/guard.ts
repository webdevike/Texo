// Worker-safe layer checks shared by the watcher and the build. build.ts adds the AST scan; the Vite build is the authority.
import { isUser } from './users'

export const pages = ['Overview','Invoices','Trucks'] as const
export const allowedImports = [
  '@mantine/core','@mantine/hooks','@mantine/charts','@mantine/dates','@mantine/notifications','@mantine/modals',
  '@mantine/spotlight','@mantine/dropzone','@mantine/carousel','@mantine/form',
  '@texo/ui','@tabler/icons-react','@fuel/api'
]
export const layerDir = (layer:string) => layer==='base' ? 'base' : 'users/'+layer
/** Every file a layer may contain. Users write only inside users/<id>/; base/ changes only by Promote or a dev commit. */
export const layerFiles = (layer:string) => {
  if(layer!=='base' && !isUser(layer)) throw Error('Unknown layer '+layer)
  const dir=layerDir(layer)
  return [...pages.map(p=>`${dir}/${p}.tsx`), `${dir}/theme.json`, `${dir}/CONTEXT.md`]
}
export function checkPaths(paths:string[], layer:string){
  const allowed=layerFiles(layer)
  const bad=paths.filter(p=>!allowed.includes(p))
  if(!paths.length || bad.length) throw Error(`Layer guard: refused diff outside ${layerDir(layer)}/: ${bad.join(', ') || 'empty'}`)
}
export function checkSource(path:string, source:string){
  if(source.length>60000) throw Error('Layer guard: file over 60 kB')
  if(path.endsWith('.json')){
    const theme=JSON.parse(source)
    if(typeof theme!=='object' || !theme || Array.isArray(theme)) throw Error('Layer guard: theme.json must be an object')
    return source
  }
  if(!path.endsWith('.tsx')) return source
  if(!/export default function \w+\s*\(/.test(source)) throw Error(`Layer guard: ${path} needs export default function`)
  for(const [,spec] of source.matchAll(/\b(?:from|import)\s*['"]([^'"]*)['"]/g))
    if(!allowedImports.includes(spec!)) throw Error(`Layer guard: import "${spec}" is not allowed`)
  if(/\bimport\s*[(.]|\brequire\s*\(/.test(source)) throw Error('Layer guard: dynamic import, import.meta and require are not allowed')
  if(/dangerouslySetInnerHTML|<\s*(script|iframe|object|embed|link|meta|base)\b/i.test(source)) throw Error('Layer guard: raw HTML injection and script/frame tags are not allowed')
  return source
}
