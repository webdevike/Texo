import type { D1Database } from '@cloudflare/workers-types'
import { z } from 'zod'
import { next } from './change.machine'
import { tableApi } from './api'
import { pages } from './guard'
import { users, isUser } from './users'

export type Env = {DB:D1Database, ASSETS:{fetch(url:string):Promise<Response>}, WATCHER:string, STAGE:string}
type Job = {id:string, state:string, prompt:string, url:string|null, user:string}
const error = (msg:string,status=400)=>new Response(msg,{status})
const sha = /^[0-9a-f]{40}$/, build = /^[0-9a-f]{12}$/
const Body = z.object({
  action:z.string(), prompt:z.string(), n:z.number(), url:z.string(), error:z.string(), commit:z.string(), build:z.string(),
  who:z.string(), layer:z.string(), page:z.string(), from:z.string()
}).partial()
export default {
  async fetch(req:Request,env:Env){
    const url = new URL(req.url), path = url.pathname
    if(!path.startsWith('/api/')){
      const file = await env.ASSETS.fetch(req.url)
      const res = new Response(file.body,{status:file.status,headers:file.headers})
      // /assets and /v/<build> are content-addressed; everything else must be fresh after a deploy.
      res.headers.set('Cache-Control',/^\/(assets|v)\//.test(path)?'public, max-age=31536000, immutable':'no-store')
      if(env.STAGE==='preview') res.headers.set('Access-Control-Allow-Origin',url.origin.replace('-preview.','-prod.'))
      res.headers.set('Content-Security-Policy',`default-src 'none'; script-src 'self' ${url.origin.replace('-prod.','-preview.')}; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`)
      return res
    }
    if(env.STAGE!=='prod') return error('Read-only preview',403)
    const db=env.DB
    if(path.startsWith('/api/t/')) return tableApi(req,db,path.slice(7))
    const watcher=req.headers.get('Authorization')==='Bearer '+env.WATCHER
    const who=req.headers.get('X-User')
    const key=path.slice(5)
    if(key==='pending' && watcher) return Response.json(await db.prepare("SELECT * FROM changes WHERE state IN ('queued','approved') LIMIT 1").first())
    if(key==='versions' && req.method==='GET'){
      const layer=url.searchParams.get('layer') ?? ''
      return Response.json((await db.prepare("SELECT n,layer,build,at,prompt,who FROM versions WHERE layer IN (?,'base') ORDER BY n DESC").bind(layer).all()).results)
    }
    const job=await db.prepare('SELECT * FROM changes WHERE id=?').bind(key).first<Job>()
    if(req.method==='GET') return job?Response.json(job):error('Unknown request',404)
    if(req.method!=='POST'||req.headers.get('Content-Type')!=='application/json') return error('Expected JSON')
    const parsed=Body.safeParse(await req.json().catch(()=>null))
    if(!parsed.success) return error('Bad request')
    const body=parsed.data
    if(['new','restore','promote'].includes(key) && !isUser(who)) return error('Pick a user',401)
    const name=isUser(who)?users[who].name:''
    if(key==='new'){
      const id=crypto.randomUUID()
      if(!body.prompt?.trim()||body.prompt.length>500) return error('Enter a short request')
      const result=await db.prepare("INSERT OR IGNORE INTO changes(id,prompt,state,who,user) VALUES(?,?,'queued',?,?)").bind(id,body.prompt.trim(),name,who).run()
      return result.meta.changes ? Response.json({id}) : error('Another change is in progress.',409)
    }
    if(key==='restore'){ // an already published version of your layer (or base, admins only): Restore is the approval
      const id=crypto.randomUUID()
      const layers=isUser(who)&&users[who].role==='admin'?[who,'base']:[who]
      const result=await db.prepare(`INSERT OR IGNORE INTO changes(id,prompt,state,who,user,kind,restore) SELECT ?,'Restore '||layer||' version '||n||': '||prompt,'approved',?,layer,'restore',commit_sha FROM versions v WHERE n=? AND layer IN (${layers.map(()=>'?').join(',')}) AND n<(SELECT max(n) FROM versions WHERE layer=v.layer)`)
        .bind(id,name,Number(body.n),...layers).run()
      return result.meta.changes ? Response.json({id}) : error('Another change is in progress, that version is live, or it is not yours.',409)
    }
    if(key==='promote'){ // admin: copy one user's page into base/ as the team default
      if(!isUser(who)||users[who].role!=='admin') return error('Only an admin can change the team default',403)
      if(!isUser(body.from)||!pages.includes(body.page as typeof pages[number])) return error('Bad page')
      const id=crypto.randomUUID()
      const result=await db.prepare("INSERT OR IGNORE INTO changes(id,prompt,state,who,user,kind,page) VALUES(?,?,'approved',?,'base','promote',?)")
        .bind(id,`Make ${users[body.from].name}'s ${body.page} the team default`,name,body.from+'/'+body.page).run()
      return result.meta.changes ? Response.json({id}) : error('Another change is in progress.',409)
    }
    if(key==='versions' && watcher){ // baseline per layer before its first publish
      if(!sha.test(body.commit??'')||!build.test(body.build??'')) return error('Bad version')
      await db.prepare("INSERT INTO versions(layer,commit_sha,build,at,prompt,who) SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM versions WHERE layer=?)")
        .bind(body.layer,body.commit,body.build,new Date().toISOString(),String(body.prompt),String(body.who),body.layer).run()
      return Response.json({ok:true})
    }
    const actions=['approve','discard',...(watcher?['claim','ready','publish','done','fail'] as const:[])] as const
    const action=actions.find(a=>a===body.action)
    if(!job||!action) return error('Forbidden',403)
    if(!watcher && job.user!==who) return error('Not your change',403)
    const state=next(job.state,action)
    if(!state) return error('Invalid transition',409)
    if(state==='live' && (!sha.test(body.commit??'')||!build.test(body.build??''))) return error('Bad version')
    const update=db.prepare('UPDATE changes SET state=?,url=?,error=? WHERE id=? AND state=?')
      .bind(state,state==='preview'?body.url??null:job.url,state==='failed'?(body.error??'').slice(0,500):null,key,job.state)
    const [result]=await db.batch(state!=='live'?[update]:[update,
      db.prepare("INSERT INTO versions(id,layer,commit_sha,build,at,prompt,who) SELECT id,user,?,?,?,prompt,coalesce(who,'Unknown') FROM changes WHERE id=? AND state='live'")
        .bind(body.commit,body.build,new Date().toISOString(),key)])
    return result!.meta.changes?Response.json({id:key,state}):error('Request changed',409)
  }
}
