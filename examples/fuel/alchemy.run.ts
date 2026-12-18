import alchemy from 'alchemy'
import { Worker, D1Database, Assets } from 'alchemy/cloudflare'
import { execFileSync } from 'node:child_process'
import { secret } from './config'
import { buildLayers } from './build'

process.env.CLOUDFLARE_API_TOKEN = JSON.parse(execFileSync('node_modules/.bin/wrangler',['auth','token','--json'],{encoding:'utf8'})).token
process.env.ALCHEMY_CI_STATE_STORE_CHECK = "false" // persistent Mini checkout
const app = await alchemy('texo-fuel',{password:secret('password')})
if (!['prod','preview'].includes(app.stage)) throw Error('Specify --stage preview or prod')
const name = 'texo-fuel-'+app.stage
console.log('Layer build', await buildLayers()) // refuses non-allowlisted imports before anything ships
// Base app (devs only): D1 schema + seed generated from config/tables.yaml by gen.ts; the API is generated from the same config.
const db = await D1Database('data',{name:name+'-data', migrationsDir:'./migrations'})
const worker = await Worker('app',{
  name, compatibilityFlags:['nodejs_compat'], compatibilityDate:'2026-10-01', entrypoint:'./worker.ts', url:true,
  assets:{run_worker_first:true},
  bindings:{ ASSETS:await Assets({path:'./dist'}), DB:db, STAGE:app.stage, WATCHER:alchemy.secret(secret('watcher')) }
})
console.log(worker.url)
await app.finalize()
