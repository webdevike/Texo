import {test,expect} from 'bun:test'
import { readFileSync, writeFileSync } from 'node:fs'
import {change,next} from './change.machine'
import {applyEdit,checkPaths,page} from './guard'
import {machineDiagram} from './machine-diagram'
test('only reviewed changes can reach production',()=>{
  expect(next('queued','approve')).toBeNull()
  expect(next('editing','publish')).toBeNull()
  expect(next('preview','publish')).toBeNull()
  expect(next('discarded','approve')).toBeNull()
  let state:string='queued'
  for(const action of ['claim','ready','approve','publish','done'] as const) state=next(state,action)!
  expect(state).toBe('live')
})
test('reject infra, API, mixed paths and active content',()=>{
  for(const path of ['alchemy.run.ts','worker.ts','customers/acme/../../worker.ts']){
    expect(()=>checkPaths([page,path])).toThrow()
    expect(()=>applyEdit('',{path,main:'<main>bad</main>'})).toThrow()
  }
  expect(()=>applyEdit('<main></main>',{path:page,main:'<main><script>alert(1)</script></main>'})).toThrow()
})
test('diagram matches',()=>{
  const file='docs/state-machines/change.md'
  const doc='# Change request\n\nD1 stores the current state. Only the watcher claims jobs and deploys them. A browser approval unlocks publication.\n\n```mermaid\n'+machineDiagram(change)+'```\n'
  if(process.env.UPDATE_MACHINE_DOCS) writeFileSync(file,doc)
  expect(readFileSync(file,'utf8')).toBe(doc)
})
