// Vite build of the shell plus one entry per user: /u/<id>.js = base/ pages overlaid with users/<id>/ pages and theme.
// Layer modules (base/, users/) may import only the allowlist and pass an AST scan, or the build fails.
// Every build is kept in builds/<id>/ (local, content-addressed) and shipped under dist/v/<id>/ for History.
import { build, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { parse } from 'acorn'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { allowedImports, checkSource, layerDir, pages } from './guard'
import { users } from './users'

const layerRoots = [resolve('base')+'/', resolve('users')+'/']
const runtime = ['react/jsx-runtime', 'react/jsx-dev-runtime'] // injected by the JSX transform
const banned = new Set(`window self globalThis top parent frames opener document location navigator
 localStorage sessionStorage indexedDB caches cookieStore fetch XMLHttpRequest WebSocket EventSource Worker SharedWorker
 BroadcastChannel postMessage importScripts eval Function constructor __proto__ prototype __defineGetter__ __defineSetter__
 __lookupGetter__ getPrototypeOf setPrototypeOf Reflect Proxy innerHTML outerHTML dangerouslySetInnerHTML
 ownerDocument defaultView getRootNode WebAssembly SharedArrayBuffer require process`.split(/\s+/))
const bannedTags = new Set(['script','iframe','object','embed','link','meta','base'])
const inLayer = (file:string) => layerRoots.some(r=>file.startsWith(r))
const fail = (file:string,msg:string):never => { throw Error(`Layer guard: ${msg} in ${file.slice(resolve('.').length+1)}`) }

function walk(node:any, visit:(n:any)=>void){
  visit(node)
  for(const key in node){
    const value=node[key]
    for(const child of Array.isArray(value)?value:[value])
      if(child && typeof child.type==='string') walk(child,visit)
  }
}
/** Scan transformed layer JS (JSX already compiled). */
export function scan(code:string, file:string){
  const jsx=new Set<string>()
  walk(parse(code,{ecmaVersion:'latest',sourceType:'module'}),node=>{
    if(node.type==='ImportDeclaration' && runtime.includes(node.source.value))
      for(const s of node.specifiers) jsx.add(s.local.name)
    if(node.type==='Identifier' && banned.has(node.name)) fail(file,`"${node.name}" is not allowed`)
    if(node.type==='Literal' && typeof node.value==='string' && banned.has(node.value)) fail(file,`"${node.value}" is not allowed`)
    if(node.type==='ImportExpression' || node.type==='MetaProperty') fail(file,'import() and import.meta are not allowed')
    if(node.type==='CallExpression' && node.callee.type==='Identifier' && jsx.has(node.callee.name)
      && node.arguments[0]?.type==='Literal' && bannedTags.has(String(node.arguments[0].value).toLowerCase()))
      fail(file,`<${node.arguments[0].value}> is not allowed`)
  })
}
const strip = (id:string) => id.split('?')[0]!

/** One virtual entry per user: the user's page if present, else base/. */
function entrySource(user:string){
  const pick = (file:string) => existsSync(`${layerDir(user)}/${file}`) ? resolve(layerDir(user),file) : resolve('base',file)
  const themes=['base/theme.json',`${layerDir(user)}/theme.json`].filter(existsSync).map(f=>resolve(f))
  return [
    `import { mountLayer } from ${JSON.stringify(resolve('shell/layer.tsx'))}`,
    ...pages.map(p=>`import ${p} from ${JSON.stringify(pick(p+'.tsx'))}`),
    ...themes.map((t,i)=>`import theme${i} from ${JSON.stringify(t)}`),
    `export const mount = (el, ctx) => mountLayer(el, ctx, {${pages.join(',')}}, [${themes.map((_,i)=>'theme'+i).join(',')}])`
  ].join('\n')
}

function layerGuard():Plugin{
  return {
    name:'layer-guard',
    resolveId:{order:'pre',handler(source,importer){
      if(source.startsWith('layer:')) return '\0'+source
      if(source==='@fuel/api') return resolve('shell/fuel-api.ts') // the generated client
      if(importer && inLayer(strip(importer)) && !allowedImports.includes(source) && !runtime.includes(source))
        fail(strip(importer),`import "${source}" is not allowed`)
      return null
    }},
    load(id){ return id.startsWith('\0layer:') ? entrySource(id.slice(7)) : null },
    transform:{order:'post',handler(code,id){
      const file=strip(id)
      if(!inLayer(file)) return null
      if(file.endsWith('.json')) return null
      if(!/\/(Overview|Invoices|Trucks)\.tsx$/.test(file)) fail(file,'only page .tsx files and theme.json can be modules')
      checkSource(file,readFileSync(file,'utf8'))
      scan(code,file)
      return null
    }}
  }
}

export const buildId = () => createHash('sha256').update(Object.keys(users).map(u=>readFileSync(`dist/u/${u}.js`,'utf8')).join('\0')).digest('hex').slice(0,12)

export async function buildLayers(){
  await build({
    configFile:false, root:resolve('shell'), logLevel:'warn', plugins:[react(),layerGuard()],
    resolve:{dedupe:['react','react-dom','@mantine/core','@mantine/hooks']},
    build:{
      outDir:resolve('dist'), emptyOutDir:true, modulePreload:{polyfill:false}, chunkSizeWarningLimit:5000,
      rolldownOptions:{
        input:{index:resolve('shell/index.html'),...Object.fromEntries(Object.keys(users).map(u=>['u/'+u,'layer:'+u]))},
        preserveEntrySignatures:'exports-only',
        output:{entryFileNames:chunk=>chunk.name.startsWith('u/')?'[name].js':'assets/[name]-[hash].js'}
      }
    }
  })
  const id=buildId(), keep='builds/'+id
  if(!existsSync(keep)){
    cpSync('dist/u',keep+'/u',{recursive:true})
    cpSync('dist/assets',keep+'/assets',{recursive:true})
  }
  for(const kept of readdirSync('builds')) cpSync('builds/'+kept,'dist/v/'+kept,{recursive:true})
  const overrides=Object.fromEntries(Object.keys(users).map(u=>[u,pages.filter(p=>existsSync(`${layerDir(u)}/${p}.tsx`))]))
  writeFileSync('dist/layers.json',JSON.stringify({build:id,overrides}))
  return id
}

if(import.meta.main) console.log('build', await buildLayers())
