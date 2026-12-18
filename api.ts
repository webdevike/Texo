// Generated CRUD API over config/tables.yaml (via config/tables.gen.ts): validation, 100-row pages,
// per-role permissions and a per-isolate rate limit. Same routes for every table:
//   GET    /api/t/<table>?page=1&limit=100&from=&to=&<field>=<value>   list (reads <table>_view, computed fields included)
//   GET    /api/t/<table>/sum?by=<field>&from=&to=&<field>=<value>     group-by totals of numeric + computed fields
//   GET    /api/t/<table>/<id>                                         one row
//   POST   /api/t/<table>            editor, admin                     create
//   PATCH  /api/t/<table>/<id>       editor, admin                     update
//   DELETE /api/t/<table>/<id>       admin                             delete
import type { D1Database } from '@cloudflare/workers-types'
import { z } from 'zod'
import { config } from './config/tables.gen'
import { users, isUser } from './users'

type TableName = keyof typeof config.tables
type Field = {type:string, required?:boolean, min?:number, max?:number, values?:readonly string[]}
const fail = (msg:string,status=400)=>Response.json({error:msg},{status})
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

function fieldSchema(f:Field){
  if(f.type==='number'){ let n=z.number(); if(f.min!==undefined) n=n.min(f.min); if(f.max!==undefined) n=n.max(f.max); return n }
  if(f.type==='ref') return z.number().int().positive()
  if(f.type==='date') return date
  if(f.type==='enum') return z.enum(f.values as [string,...string[]])
  return z.string().trim().min(1).max(200)
}
const schemas = Object.fromEntries(Object.entries(config.tables).map(([name,t])=>{
  const shape = Object.fromEntries(Object.entries(t.fields).map(([k,f])=>{
    const s=fieldSchema(f as Field); return [k,(f as Field).required?s:s.nullish()]
  }))
  return [name,z.object(shape).strict()]
})) as Record<TableName,z.ZodObject>

const hits = new Map<string,{n:number,reset:number}>()
function limited(ip:string){
  const now=Date.now(), hit=hits.get(ip)
  if(!hit || hit.reset<now){ hits.set(ip,{n:1,reset:now+60000}); return false }
  return ++hit.n>config.rate_limit_per_minute
}

/** Filters from the query string: from/to bound the table's date field, any other field is equality. */
function where(table:TableName, params:URLSearchParams){
  const fields=config.tables[table].fields as Record<string,Field>
  const cols=[...Object.keys(fields),'id']
  const dateCol=Object.keys(fields).find(k=>fields[k]!.type==='date')
  const clauses:string[]=[], binds:(string|number)[]=[]
  for(const [key,value] of params){
    if(['page','limit','by','order'].includes(key)) continue
    if((key==='from'||key==='to') && dateCol){ if(!date.safeParse(value).success) throw Error('Bad '+key); clauses.push(`${dateCol} ${key==='from'?'>=':'<='} ?`); binds.push(value); continue }
    if(!cols.includes(key)) throw Error('Unknown filter '+key)
    clauses.push(`${key} = ?`); binds.push(['number','ref'].includes(fields[key]?.type ?? 'ref') ? Number(value) : value)
  }
  return {sql:clauses.length?' WHERE '+clauses.join(' AND '):'', binds}
}

export async function tableApi(req:Request, db:D1Database, path:string):Promise<Response>{
  if(limited(req.headers.get('CF-Connecting-IP') ?? 'local')) return fail('Rate limited',429)
  const user=req.headers.get('X-User')
  if(!isUser(user)) return fail('Pick a user',401)
  const can=config.roles[users[user].role] as readonly string[]
  const [name,id]=path.split('/') as [string,string|undefined]
  if(!Object.hasOwn(config.tables,name)) return fail('Unknown table',404)
  const table=name as TableName
  const fields=config.tables[table].fields as Record<string,Field>
  const view=table+'_view'
  const url=new URL(req.url)
  try{
    if(req.method==='GET'){
      if(!can.includes('read')) return fail('Forbidden',403)
      if(id==='sum'){
        const by=url.searchParams.get('by') ?? ''
        if(!Object.hasOwn(fields,by)) return fail('Unknown group field')
        const numeric=[...Object.keys(fields).filter(k=>fields[k]!.type==='number'), ...Object.keys((config.tables[table] as {computed?:object}).computed ?? {})]
        const w=where(table,url.searchParams)
        const rows=await db.prepare(`SELECT ${by} AS key, COUNT(*) AS count${numeric.map(k=>`, ROUND(SUM(${k}),2) AS ${k}`).join('')} FROM ${view}${w.sql} GROUP BY ${by} ORDER BY ${by}`).bind(...w.binds).all()
        return Response.json(rows.results)
      }
      if(id){
        const row=await db.prepare(`SELECT * FROM ${view} WHERE id=?`).bind(Number(id)).first()
        return row?Response.json(row):fail('Not found',404)
      }
      const limit=Math.min(config.page_limit, Math.max(1,Number(url.searchParams.get('limit') ?? config.page_limit)||config.page_limit))
      const page=Math.max(1,Number(url.searchParams.get('page') ?? 1)||1)
      const w=where(table,url.searchParams)
      const order=Object.values(fields).some(f=>f.type==='date') ? 'date DESC, id DESC' : 'id'
      const [rows,total]=await db.batch([
        db.prepare(`SELECT * FROM ${view}${w.sql} ORDER BY ${order} LIMIT ? OFFSET ?`).bind(...w.binds,limit,(page-1)*limit),
        db.prepare(`SELECT COUNT(*) AS n FROM ${table}${w.sql}`).bind(...w.binds)
      ])
      return Response.json({rows:rows!.results, page, limit, total:(total!.results[0] as {n:number}).n})
    }
    const need=req.method==='DELETE'?'delete':'write'
    if(!can.includes(need)) return fail('Forbidden: '+users[user].role+' cannot '+need,403)
    if(req.method==='DELETE' && id){
      const r=await db.prepare(`DELETE FROM ${table} WHERE id=?`).bind(Number(id)).run()
      return r.meta.changes?Response.json({ok:true}):fail('Not found',404)
    }
    const body=await req.json().catch(()=>null)
    const parsed=(req.method==='PATCH'?schemas[table].partial():schemas[table]).safeParse(body)
    if(!parsed.success) return fail(parsed.error.issues.map(i=>`${i.path.join('.')}: ${i.message}`).join('; '))
    const data=parsed.data as Record<string,string|number|null>
    const keys=Object.keys(data)
    if(!keys.length) return fail('Nothing to change')
    if(req.method==='POST' && !id){
      const row=await db.prepare(`INSERT INTO ${table}(${keys.join(',')}) VALUES(${keys.map(()=>'?').join(',')}) RETURNING id`).bind(...keys.map(k=>data[k]??null)).first<{id:number}>()
      return Response.json(row,{status:201})
    }
    if(req.method==='PATCH' && id){
      const r=await db.prepare(`UPDATE ${table} SET ${keys.map(k=>k+'=?').join(',')} WHERE id=?`).bind(...keys.map(k=>data[k]??null),Number(id)).run()
      return r.meta.changes?Response.json({ok:true}):fail('Not found',404)
    }
    return fail('Method not allowed',405)
  }catch(e){ return fail(e instanceof Error?e.message:'Bad request') }
}
