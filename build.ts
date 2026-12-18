// Vite build of shell + tenant page. Tenant modules may import only allowlisted packages and pass an AST scan.
// Every build is kept in builds/<id>/ (local, content-addressed) and shipped under dist/v/<id>/ for History.
import { build, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { parse } from 'acorn'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { allowedImports, app, checkSource, tenantFiles } from './guard'

const dir = resolve('customers/acme')+'/'
const modules = [resolve(app), resolve('customers/acme/data.ts')]
const runtime = ['react/jsx-runtime', 'react/jsx-dev-runtime'] // injected by the JSX transform
const banned = new Set(`window self globalThis top parent frames opener document location navigator history
 localStorage sessionStorage indexedDB caches cookieStore fetch XMLHttpRequest WebSocket EventSource Worker SharedWorker
 BroadcastChannel postMessage importScripts eval Function constructor __proto__ prototype __defineGetter__ __defineSetter__
 __lookupGetter__ getPrototypeOf setPrototypeOf getOwnPropertyDescriptor getOwnPropertyDescriptors getOwnPropertyNames
 Reflect Proxy setTimeout setInterval requestAnimationFrame queueMicrotask ref innerHTML outerHTML dangerouslySetInnerHTML
 ownerDocument defaultView getRootNode target currentTarget nativeEvent srcElement relatedTarget view open alert
 Image Audio Notification crypto WebAssembly SharedArrayBuffer require process component renderRoot`.split(/\s+/))
const fail = (file:string,msg:string):never => { throw Error(`Tenant guard: ${msg} in ${file.slice(dir.length)}`) }

function walk(node:any, visit:(n:any)=>void){
  visit(node)
  for(const key in node){
    const value=node[key]
    for(const child of Array.isArray(value)?value:[value])
      if(child && typeof child.type==='string') walk(child,visit)
  }
}
/** Scan transformed tenant JS (JSX already compiled). */
export function scan(code:string, file:string){
  const jsx=new Set<string>()
  walk(parse(code,{ecmaVersion:'latest',sourceType:'module'}),node=>{
    if(node.type==='ImportDeclaration' && runtime.includes(node.source.value))
      for(const s of node.specifiers) jsx.add(s.local.name)
    if(node.type==='Identifier' && banned.has(node.name)) fail(file,`"${node.name}" is not allowed`)
    if(node.type==='ImportExpression' || node.type==='MetaProperty') fail(file,'import() and import.meta are not allowed')
    const key=node.type==='MemberExpression'?node.property:['Property','MethodDefinition','PropertyDefinition'].includes(node.type)?node.key:null
    if(key && node.computed && !(key.type==='Literal' && typeof key.value==='number')) fail(file,'computed property access is not allowed')
    if(node.type==='CallExpression' && node.callee.type==='Identifier' && jsx.has(node.callee.name) && node.arguments[0]?.type==='Literal')
      fail(file,`HTML tag <${node.arguments[0].value}> is not allowed, use Mantine components`)
  })
}
const strip = (id:string) => id.split('?')[0]!

function tenantGuard():Plugin{
  return {
    name:'tenant-guard',
    resolveId:{order:'pre',handler(source,importer){
      if(importer && strip(importer).startsWith(dir) && !allowedImports.includes(source) && !runtime.includes(source))
        fail(strip(importer),`import "${source}" is not allowed`)
      return null
    }},
    transform:{order:'post',handler(code,id){
      const file=strip(id)
      if(!file.startsWith(dir)) return null
      if(!modules.includes(file)) fail(file,'only App.tsx and data.ts can be modules')
      if(file===modules[0]) checkSource({path:app,source:readFileSync(file,'utf8')})
      scan(code,file)
      return null
    }}
  }
}

export const buildId = () => createHash('sha256').update(readFileSync('dist/tenant.js')).digest('hex').slice(0,12)

export async function buildTenant(){
  await build({
    configFile:false, root:resolve('shell'), logLevel:'warn', plugins:[react(),tenantGuard()],
    build:{
      outDir:resolve('dist'), emptyOutDir:true, modulePreload:{polyfill:false},
      rolldownOptions:{
        input:{index:resolve('shell/index.html'),tenant:resolve('shell/tenant.tsx')},
        preserveEntrySignatures:'exports-only',
        output:{entryFileNames:chunk=>chunk.name==='tenant'?'tenant.js':'assets/[name]-[hash].js'}
      }
    }
  })
  const id=buildId(), keep='builds/'+id
  if(!existsSync(keep)){
    cpSync('dist/tenant.js',keep+'/tenant.js')
    cpSync('dist/assets',keep+'/assets',{recursive:true})
  }
  for(const kept of readdirSync('builds')) cpSync('builds/'+kept,'dist/v/'+kept,{recursive:true})
  for(const file of tenantFiles) cpSync(file,'dist/_tenant/'+file.split('/').at(-1))
  return id
}

if(import.meta.main) console.log('build', await buildTenant())
