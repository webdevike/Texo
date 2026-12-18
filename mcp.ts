import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { z } from 'zod'
import { app, checkSource, tenantFiles } from './guard'
import type { Env } from './worker'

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
  const server=new McpServer({name:'Acme fleet',version:'2.0.0'})
  const read=async(path:string)=>{ // published copies of the tenant sources ship under /_tenant/
    const file=await env.ASSETS.fetch(root+'/_tenant/'+path.split('/').at(-1))
    if(!file.ok) throw Error('Asset unavailable')
    return file.text()
  }
  const db=env.DB
  server.registerTool('list_files',{description:'List the Acme tenant files. Only App.tsx is writable.',inputSchema:{}},
    async()=>result(tenantFiles))
  server.registerTool('read_file',{description:'Read a published Acme file. Read CONTEXT.md first: it lists the allowed imports and Mantine components.',
    inputSchema:{path:z.enum(tenantFiles as [string,...string[]])}},async({path})=>result(await read(path)))
  server.registerTool('write_file',{
    description:'Stage a new App.tsx: the complete React page (default export App) using only @mantine/core, @mantine/charts, @tabler/icons-react and ./data. Returns a draft ID. The preview build rejects anything CONTEXT.md forbids.',
    inputSchema:{path:z.literal(app),source:z.string().max(40000)}
  },async({path,source})=>{
    checkSource({path,source})
    const draft=crypto.randomUUID()
    await db.prepare('INSERT INTO drafts(id,base,source) VALUES(?,?,?)').bind(draft,await read(app),source).run()
    return result({draft})
  })
  const links=(draft:string)=>({review:root+'/#review='+draft,preview})
  server.registerTool('request_preview',{
    description:'Queue this draft for a preview build. Use status until ready. Give the human the review link: the app opens with a Current | New toggle and only they can Publish.',
    inputSchema:{draft:id,summary:z.string().min(1).max(500)}
  },async({draft,summary})=>{
    const insert=await db.prepare("INSERT OR IGNORE INTO changes(id,prompt,state,who) SELECT id,?,'queued','Claude connector' FROM drafts WHERE id=? AND base=?")
      .bind(summary,draft,await read(app)).run()
    if(!insert.meta.changes) throw Error('Draft stale, unknown, already submitted or queue busy')
    return result({state:'queued',...links(draft)})
  })
  server.registerTool('status',{description:'Wait briefly for a queued preview and return state, any build error and links.',
    inputSchema:{draft:id}},async({draft})=>{
    for(let n=0;;n++){
      const row=await db.prepare('SELECT state,error FROM changes JOIN drafts USING(id) WHERE id=?').bind(draft).first<{state:string,error:string|null}>()
      if(!row) throw Error('No preview request for that draft')
      if(!['queued','editing'].includes(row.state)||n===6) return result({...row,...links(draft)})
      await new Promise(resolve=>setTimeout(resolve,2000))
    }
  })
  const transport=new WebStandardStreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true})
  await server.connect(transport)
  return transport.handleRequest(req)
}
