import {test,expect} from 'bun:test'
import { readFileSync, writeFileSync } from 'node:fs'
import {change,next} from './change.machine'
import {app,checkPaths,checkSource} from './guard'
import {scan} from './build'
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
  const ok="import {Text} from '@mantine/core'\nimport {fills} from './data'\nexport default function App(){return <Text c=\"teal\">{fills.length}</Text>}"
  expect(checkSource({path:app,source:ok})).toBe(ok)
  for(const path of ['alchemy.run.ts','worker.ts','customers/acme/data.ts','customers/acme/../../worker.ts']){
    expect(()=>checkPaths([app,path])).toThrow()
    expect(()=>checkSource({path,source:ok})).toThrow()
  }
  for(const bad of ["import x from 'react'","import '../../worker'","const m=import('x')",'<Text style={{color:"red"}}/>'])
    expect(()=>checkSource({path:app,source:ok+'\n'+bad})).toThrow('Tenant guard')
  const file=process.cwd()+'/customers/acme/App.tsx'
  for(const js of ['window.fetch("/api")','const f=fetch','const c=({}).constructor','const k="x";const v=({})[k]',
    'const {constructor:c}={}','import {jsx} from "react/jsx-runtime";jsx("script",{})','const u=import.meta.url'])
    expect(()=>scan(js,file)).toThrow('Tenant guard')
  expect(()=>scan('import {jsx} from "react/jsx-runtime";import {Text} from "@mantine/core";const rows=[1,2];jsx(Text,{children:rows[0]+rows.at(-1)})',file)).not.toThrow()
})
test('diagram matches',()=>{
  const file='docs/state-machines/change.md'
  const doc='# Change request\n\nD1 stores the current state. Only the watcher claims jobs and deploys them. A browser approval unlocks publication. A History restore of an already published version is inserted as approved.\n\n```mermaid\n'+machineDiagram(change)+'```\n'
  if(process.env.UPDATE_MACHINE_DOCS) writeFileSync(file,doc)
  expect(readFileSync(file,'utf8')).toBe(doc)
})
