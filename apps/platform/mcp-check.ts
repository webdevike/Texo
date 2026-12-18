import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import {secret,origin} from './config'
import {app,tenantFiles} from './guard'
import assert from 'node:assert/strict'
const url=new URL(origin('prod')+'/mcp')
assert.equal((await fetch(url,{method:'POST'})).status,401)
const client=new Client({name:'acme-check',version:'1'})
await client.connect(new StreamableHTTPClientTransport(url,{requestInit:{headers:{Authorization:'Bearer '+secret('mcp')}}}))
const names=(await client.listTools()).tools.map(t=>t.name).sort()
console.log(names)
assert.deepEqual(names,['list_files','read_file','request_preview','status','write_file'])
for(const path of tenantFiles){
  const res=await client.callTool({name:'read_file',arguments:{path}})
  assert.equal((res.content as {text:string}[])[0]!.text,await Bun.file(path).text())
  console.log('matched',path)
}
const source=await Bun.file(app).text()
for(const path of ['../worker.ts','alchemy.run.ts','customers/acme/../../worker.ts','customers/other/App.tsx','customers/acme/data.ts','customers/acme/CONTEXT.md']){
  for(const name of ['read_file','write_file']){
    if(name==='read_file' && tenantFiles.includes(path)) continue
    const res=await client.callTool({name,arguments:{path,source}})
    assert.ok(res.isError)
  }
  console.log('denied',path)
}
const bad=await client.callTool({name:'write_file',arguments:{path:app,source:"import x from 'react'\n"+source}})
assert.ok(bad.isError)
console.log('denied import react')
const ok=await client.callTool({name:'write_file',arguments:{path:app,source:source.replace('Fuel savings','Fuel savings ')}})
assert.ok(!ok.isError && JSON.parse((ok.content as {text:string}[])[0]!.text).draft)
console.log('staged draft (not submitted)')
await client.close()
