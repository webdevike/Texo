import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import {secret,origin} from './config'
import assert from 'node:assert/strict'
const url=new URL(origin('prod')+'/mcp')
assert.equal((await fetch(url,{method:'POST'})).status,401)
const client=new Client({name:'acme-check',version:'1'})
await client.connect(new StreamableHTTPClientTransport(url,{requestInit:{headers:{Authorization:'Bearer '+secret('mcp')}}}))
const names=(await client.listTools()).tools.map(t=>t.name).sort()
console.log(names)
assert.deepEqual(names,['list_files','read_file','request_preview','status','write_file'])
for(const path of ['customers/acme/CONTEXT.md','customers/acme/index.html']){
  const res=await client.callTool({name:'read_file',arguments:{path}})
  assert.equal((res.content as any)[0].text,await Bun.file(path).text())
  console.log('matched',path)
}
for(const path of ['../worker.ts','alchemy.run.ts','customers/acme/../../worker.ts','customers/other/index.html']){
  for(const name of ['read_file','write_file']){
    const res=await client.callTool({name,arguments:{path,...(name==='write_file'?{main:'<main>bad</main>'}:{})}})
    assert.ok(res.isError)
  }
  console.log('denied',path)
}
await client.close()
