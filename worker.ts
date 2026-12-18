import { mcp } from './mcp'
import type { D1Database } from '@cloudflare/workers-types'
import { next } from './change.machine'
import ui from './ui.js.txt'

export type Env = {MCP_KEY:string, DB:D1Database, ASSETS:{fetch(url:string):Promise<Response>}, WATCHER:string, STAGE:string}
type Job = {id:string, state:string, prompt:string, url:string|null}
const error = (msg:string,status=400)=>new Response(msg,{status})
export default {
  async fetch(req:Request,env:Env){
    const path = new URL(req.url).pathname
    if(path==='/mcp') return mcp(req,env)
    if(path==='/ui.js') return new Response(ui,{headers:{'Content-Type':'text/javascript','Cache-Control':'no-store'}})
    if(!path.startsWith('/api/')){
      const file = await env.ASSETS.fetch(req.url)
      const res = new Response(file.body,{status:file.status,headers:file.headers})
      res.headers.set('Cache-Control','no-store')
      res.headers.set('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
      return res
    }
    if(env.STAGE!=='prod') return error('Read-only preview',403)
    const db=env.DB
    const watcher=req.headers.get('Authorization')==='Bearer '+env.WATCHER
    const key=path.slice(5)
    if(key==='pending' && watcher) return Response.json(await db.prepare("SELECT changes.*, drafts.main, drafts.base FROM changes LEFT JOIN drafts USING(id) WHERE state IN ('queued','approved') LIMIT 1").first())
    const job=await db.prepare('SELECT * FROM changes WHERE id=?').bind(key).first<Job>()
    if(req.method==='GET') return job?Response.json(job):error('Unknown request',404)
    if(req.method!=='POST'||req.headers.get('Content-Type')!=='application/json') return error('Expected JSON')
    const body=await req.json().catch(()=>null)
    if(!body) return error('Bad request')
    if(key==='new'){
      const id=crypto.randomUUID()
      if(typeof body.prompt!=='string'||!body.prompt.trim()||body.prompt.length>500) return error('Enter a short request')
      const result=await db.prepare("INSERT OR IGNORE INTO changes VALUES(?,?,'queued',NULL)").bind(id,body.prompt.trim()).run()
      return result.meta.changes ? Response.json({id}) : error('Another change is in progress.',409)
    }
    if(!job||!['approve','discard',...(watcher?['claim','ready','publish','done','fail']:[])].includes(body.action)) return error('Forbidden',403)
    const state=next(job.state,body.action)
    if(!state) return error('Invalid transition',409)
    const result=await db.prepare('UPDATE changes SET state=?,url=? WHERE id=? AND state=?')
      .bind(state,state==='preview'?body.url:job.url,key,job.state).run()
    return result.meta.changes?Response.json({id:key,state}):error('Request changed',409)
  }
}
