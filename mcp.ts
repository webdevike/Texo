import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { z } from 'zod'
import { page, applyEdit } from './guard'
import type { Env } from './worker'

const context='customers/acme/CONTEXT.md'
const root='https://icm-acme-prod.ikey2244.workers.dev'
const preview='https://icm-acme-preview.ikey2244.workers.dev'
const result=(data:unknown)=>({content:[{type:'text' as const,text:typeof data==='string'?data:JSON.stringify(data)}]})
const id=z.string().uuid()

export async function mcp(req:Request,env:Env){
  if(env.STAGE!=='prod') return new Response('Read-only preview',{status:403})
  if(req.headers.get('Authorization')!=='Bearer '+env.MCP_KEY)
    return new Response('Acme token required',{status:401,headers:{'WWW-Authenticate':'Bearer realm="Acme"'}})
  const origin=req.headers.get('Origin')
  if(origin && ![root,'https://claude.ai'].includes(origin)) return new Response('Forbidden',{status:403})
  if(req.method!=='POST') return new Response(null,{status:405,headers:{Allow:'POST'}})
  const server=new McpServer({name:'Acme fleet',version:'1.0.0'})
  const read=async(path:string)=>{
    const file=await env.ASSETS.fetch(root+(path===page?'/':'/CONTEXT.md'))
    if(!file.ok) throw Error('Asset unavailable')
    return file.text()
  }
  const db=env.DB
  server.registerTool('list_files',{description:'List the Acme tenant files.',inputSchema:{}},
    async()=>result([context,page]))
  server.registerTool('read_file',{description:'Read a published Acme file. Read CONTEXT.md first.',
    inputSchema:{path:z.enum([context,page])}},async({path})=>result(await read(path)))
  server.registerTool('write_file',{
    description:'Stage a dashboard edit. Supply only the complete replacement <main>...</main> section, existing tags without attributes. Returns a draft ID. Context and controls are protected.',
    inputSchema:{path:z.literal(page),main:z.string().max(16000)}
  },async({path,main})=>{
    const base=await read(page)
    applyEdit(base,{path,main})
    const draft=crypto.randomUUID()
    await db.prepare('INSERT INTO drafts VALUES(?,?,?)').bind(draft,base,main).run()
    return result({draft})
  })
  const links=(draft:string)=>({preview,review:root+'/#review='+draft})
  server.registerTool('request_preview',{
    description:'Queue this draft for preview. Use status until ready. Return both preview and review links to the human. Only they can approve in the app.',
    inputSchema:{draft:id,summary:z.string().min(1).max(500)}
  },async({draft,summary})=>{
    const insert=await db.prepare("INSERT OR IGNORE INTO changes SELECT id,?,'queued',NULL FROM drafts WHERE id=? AND base=?")
      .bind(summary,draft,await read(page)).run()
    if(!insert.meta.changes) throw Error('Draft stale, unknown, already submitted or queue busy')
    return result({state:'queued',...links(draft)})
  })
  server.registerTool('status',{description:'Wait briefly for a queued preview and return state and links.',
    inputSchema:{draft:id}},async({draft})=>{
    for(let n=0;;n++){
      const row=await db.prepare('SELECT state FROM changes JOIN drafts USING(id) WHERE id=?').bind(draft).first<{state:string}>()
      if(!row) throw Error('No preview request for that draft')
      if(!['queued','editing'].includes(row.state)||n===6) return result({...row,...links(draft)})
      await new Promise(resolve=>setTimeout(resolve,2000))
    }
  })
  const transport=new WebStandardStreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true})
  await server.connect(transport)
  return transport.handleRequest(req)
}
