// Worker-safe tenant checks. build.ts adds the AST scan; the Vite build is the authority.
export const app = 'customers/acme/App.tsx'
export const tenantFiles = ['customers/acme/CONTEXT.md', app, 'customers/acme/data.ts']
export const allowedImports = ['@mantine/core', '@mantine/charts', '@tabler/icons-react', './data']

export function checkPaths(paths:string[]) {
  if (paths.length!==1 || paths[0]!==app) throw Error('Tenant guard: refused diff outside '+app)
}
export function checkSource(edit:{path:string,source:string}){
  checkPaths([edit.path])
  const {source}=edit
  if(!source.trim() || source.length>40000) throw Error('Tenant guard: expected a complete App.tsx under 40 kB')
  for(const [,spec] of source.matchAll(/\b(?:from|import)\s*['"]([^'"]*)['"]/g))
    if(!allowedImports.includes(spec!)) throw Error(`Tenant guard: import "${spec}" is not allowed`)
  if(/\bimport\s*[(.]|\brequire\s*\(/.test(source)) throw Error('Tenant guard: dynamic import, import.meta and require are not allowed')
  if(/\s(?:style|styles|className|classNames|component|renderRoot)\s*=/.test(source))
    throw Error('Tenant guard: theme style props only (no style, className, styles, component)')
  return source
}
