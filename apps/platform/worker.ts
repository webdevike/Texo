import { mcp } from './mcp'
import type { D1Database } from '@cloudflare/workers-types'
import { next } from './change.machine'
import { z } from 'zod'

export type Env = {MCP_KEY:string, DB:D1Database, ASSETS:{fetch(url:string):Promise<Response>}, WATCHER:string, STAGE:string}
type Job = {id:string, state:string, prompt:string, url:string|null}
const error = (msg:string,status=400)=>new Response(msg,{status})
const sha = /^[0-9a-f]{40}$/, build = /^[0-9a-f]{12}$/
const Body = z.object({
  action:z.string(), prompt:z.string(), n:z.number(), url:z.string(), error:z.string(), commit:z.string(), build:z.string(), who:z.string()
}).partial()
export default {
  async fetch(req:Request,env:Env){
    const url = new URL(req.url), path = url.pathname
    if(path==='/mcp') return mcp(req,env)
    if(!path.startsWith('/api/')){
      const file = await env.ASSETS.fetch(req.url)
      const res = new Response(file.body,{status:file.status,headers:file.headers})
      // /assets and /v/<build> are content-addressed; everything else must be fresh after a deploy.
      res.headers.set('Cache-Control',/^\/(assets|v)\//.test(path)?'public, max-age=31536000, immutable':'no-store')
      if(env.STAGE==='preview') res.headers.set('Access-Control-Allow-Origin',url.origin.replace('-preview.','-prod.'))
      res.headers.set('Content-Security-Policy',`default-src 'none'; script-src 'self' ${url.origin.replace('-prod.','-preview.')}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`)
      return res
    }
    if(env.STAGE!=='prod') return error('Read-only preview',403)
    const db=env.DB
    const watcher=req.headers.get('Authorization')==='Bearer '+env.WATCHER
    const key=path.slice(5)
    if(key==='pending' && watcher) return Response.json(await db.prepare("SELECT changes.*, drafts.source, drafts.base FROM changes LEFT JOIN drafts USING(id) WHERE state IN ('queued','approved') LIMIT 1").first())
    if(key==='versions' && req.method==='GET') return Response.json((await db.prepare('SELECT n,build,at,prompt,who FROM versions ORDER BY n DESC').all()).results)
    const job=await db.prepare('SELECT * FROM changes WHERE id=?').bind(key).first<Job>()
    if(req.method==='GET') return job?Response.json(job):error('Unknown request',404)
    if(req.method!=='POST'||req.headers.get('Content-Type')!=='application/json') return error('Expected JSON')
    const parsed=Body.safeParse(await req.json().catch(()=>null))
    if(!parsed.success) return error('Bad request')
    const body=parsed.data
    if(key==='new'){
      const id=crypto.randomUUID()
      if(!body.prompt?.trim()||body.prompt.length>500) return error('Enter a short request')
      const result=await db.prepare("INSERT OR IGNORE INTO changes(id,prompt,state,who) VALUES(?,?,'queued','Acme web app')").bind(id,body.prompt.trim()).run()
      return result.meta.changes ? Response.json({id}) : error('Another change is in progress.',409)
    }
    if(key==='restore'){ // an already published version: picking Restore is the approval, so it starts approved
      const id=crypto.randomUUID()
      const result=await db.prepare(`INSERT OR IGNORE INTO changes(id,prompt,state,who,restore)
        SELECT ?,'Restore version '||n||': '||iif(prompt LIKE 'Restore version %',substr(prompt,instr(prompt,': ')+2),prompt),'approved','Acme web app (restore)',commit_sha
        FROM versions WHERE n=? AND n<(SELECT max(n) FROM versions)`)
        .bind(id,Number(body.n)).run()
      return result.meta.changes ? Response.json({id}) : error('Another change is in progress or that version is live.',409)
    }
    if(key==='versions' && watcher){ // baseline before the first publish
      if(!sha.test(body.commit??'')||!build.test(body.build??'')) return error('Bad version')
      await db.prepare("INSERT INTO versions(commit_sha,build,at,prompt,who) SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM versions)")
        .bind(body.commit,body.build,new Date().toISOString(),String(body.prompt),String(body.who)).run()
      return Response.json({ok:true})
    }
    const actions=['approve','discard',...(watcher?['claim','ready','publish','done','fail'] as const:[])] as const
    const action=actions.find(a=>a===body.action)
    if(!job||!action) return error('Forbidden',403)
    const state=next(job.state,action)
    if(!state) return error('Invalid transition',409)
    if(state==='live' && (!sha.test(body.commit??'')||!build.test(body.build??''))) return error('Bad version')
    const update=db.prepare('UPDATE changes SET state=?,url=?,error=? WHERE id=? AND state=?')
      .bind(state,state==='preview'?body.url??null:job.url,state==='failed'?(body.error??'').slice(0,500):null,key,job.state)
    const [result]=await db.batch(state!=='live'?[update]:[update,
      db.prepare("INSERT INTO versions(id,commit_sha,build,at,prompt,who) SELECT id,?,?,?,prompt,coalesce(who,'Unknown') FROM changes WHERE id=? AND state='live'")
        .bind(body.commit,body.build,new Date().toISOString(),key)])
    return result!.meta.changes?Response.json({id:key,state}):error('Request changed',409)
  }
}
