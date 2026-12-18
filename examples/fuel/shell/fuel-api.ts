// `@fuel/api`: the generated API client, the only data door for layer pages (raw fetch is banned there).
// Reads are cached per URL for the page's lifetime, so flipping Current | New re-renders instantly.
import { useEffect, useState } from 'react'
import { config } from '../config/tables.gen'
import { users, type UserId } from '../users'

export type Truck = {id:number, name:string, fleet:string, fuel_type:'diesel'|'gasoline', tank_gal:number, dispatcher:string|null}
/** `wholesale` and `savings` are computed: savings = (price_paid - wholesale - fair_margin) * gallons (USD overpaid). */
export type Invoice = {id:number, truck_id:number, date:string, gallons:number, price_paid:number, supplier:string, region:string, wholesale:number, savings:number}
export type Wholesale = {id:number, date:string, region:string, price_gal:number}
type Rows = {trucks:Truck, invoices:Invoice, wholesale:Wholesale}
export type Table = keyof Rows
/** Filters: `from`/`to` (YYYY-MM-DD) bound the date; any other field is equality. */
export type Query = Record<string,string|number|undefined>
export type Sum = {key:string|number, count:number} & Record<string,number>
export const fairMargin = config.fair_margin

let session:UserId = 'dana'
export function setSession(user:UserId){ session=user }
/** The signed-in demo user: {id, name, title, role}. */
export const useMe = () => ({id:session, ...users[session]})

const cache = new Map<string,Promise<unknown>>()
async function get<T>(path:string):Promise<T>{
  const res=await fetch(path,{headers:{'X-User':session}})
  if(!res.ok) throw Error((await res.json().catch(()=>({error:res.statusText}))).error)
  return res.json()
}
const qs = (q:Query={}) => new URLSearchParams(Object.entries(q).filter(([,v])=>v!==undefined&&v!=='').map(([k,v])=>[k,String(v)])).toString()
function cached<T>(key:string, load:()=>Promise<T>):Promise<T>{
  let p=cache.get(session+key)
  if(!p){ p=load(); cache.set(session+key,p); p.catch(()=>cache.delete(session+key)) }
  return p as Promise<T>
}
/** Every row matching the query, fetched 100 per page. */
export function fetchRows<T extends Table>(table:T, query?:Query):Promise<Rows[T][]>{
  return cached(`/api/t/${table}?${qs(query)}`, async()=>{
    const all:Rows[T][]=[]
    for(let page=1;page<=50;page++){
      const res=await get<{rows:Rows[T][],total:number}>(`/api/t/${table}?${qs({...query,page,limit:config.page_limit})}`)
      all.push(...res.rows)
      if(all.length>=res.total || !res.rows.length) break
    }
    return all
  })
}
/** Totals grouped by `by`: count plus SUM of every numeric and computed field (gallons, price_paid, savings…). */
export const fetchSum = (table:Table, by:string, query?:Query) => cached(`/api/t/${table}/sum?${qs({...query,by})}`, ()=>get<Sum[]>(`/api/t/${table}/sum?${qs({...query,by})}`))

function useLoad<T>(load:()=>Promise<T>, key:string){
  const [state,setState]=useState<{data:T|undefined,loading:boolean,error:string|null}>({data:undefined,loading:true,error:null})
  useEffect(()=>{
    let live=true
    setState(s=>({...s,loading:true}))
    load().then(data=>live&&setState({data,loading:false,error:null}),e=>live&&setState({data:undefined,loading:false,error:String(e.message)}))
    return ()=>{live=false}
  },[key])
  return state
}
/** `const {data: invoices = [], loading} = useRows('invoices', {from:'2026-12-01'})` */
export const useRows = <T extends Table>(table:T, query?:Query) => useLoad(()=>fetchRows(table,query), table+qs(query))
/** `const {data: bySupplier = []} = useSum('invoices', 'supplier')` */
export const useSum = (table:Table, by:string, query?:Query) => useLoad(()=>fetchSum(table,by,query), table+by+qs(query))

async function write(method:string, path:string, body?:object){
  const res=await fetch(path,{method,headers:{'X-User':session,'Content-Type':'application/json'},body:body&&JSON.stringify(body)})
  const json=await res.json()
  if(!res.ok) throw Error(json.error)
  cache.clear()
  return json
}
export const createRow = (table:Table, row:object) => write('POST',`/api/t/${table}`,row)
export const updateRow = (table:Table, id:number, patch:object) => write('PATCH',`/api/t/${table}/${id}`,patch)
export const deleteRow = (table:Table, id:number) => write('DELETE',`/api/t/${table}/${id}`)
