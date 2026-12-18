import {test,expect} from 'bun:test'
import {next} from './change.machine'
import {checkPaths,checkSource} from './guard'
import {scan} from './build'
test('only reviewed changes can reach production',()=>{
  expect(next('queued','approve')).toBeNull()
  expect(next('editing','publish')).toBeNull()
  expect(next('preview','publish')).toBeNull()
  expect(next('discarded','approve')).toBeNull()
  let state:string='queued'
  for(const action of ['claim','ready','approve','publish','done'] as const) state=next(state,action)!
  expect(state).toBe('live')
})
test('a user may only touch their own layer',()=>{
  expect(()=>checkPaths(['users/sam/Invoices.tsx','users/sam/theme.json'],'sam')).not.toThrow()
  for(const path of ['alchemy.run.ts','worker.ts','config/tables.yaml','base/Overview.tsx','users/dana/Overview.tsx','users/sam/../../worker.ts','users/sam/helper.ts'])
    expect(()=>checkPaths(['users/sam/Overview.tsx',path],'sam')).toThrow('Layer guard')
  expect(()=>checkPaths(['base/Invoices.tsx'],'base')).not.toThrow()
})
test('imports are allowlisted and active content is refused',()=>{
  const ok="import {BaseText} from '@texo/ui'\nimport {useDisclosure} from '@mantine/hooks'\nimport {useRows} from '@fuel/api'\nexport default function Overview(){return <BaseText>{1}</BaseText>}"
  expect(checkSource('users/dana/Overview.tsx',ok)).toBe(ok)
  for(const bad of ["import x from 'react'","import '../../worker'","import x from 'lodash'","const m=import('x')",'<div dangerouslySetInnerHTML={{__html:""}}/>','<script src="x"/>'])
    expect(()=>checkSource('users/dana/Overview.tsx',ok+'\n'+bad)).toThrow('Layer guard')
  const file=process.cwd()+'/users/dana/Overview.tsx'
  for(const js of ['window.fetch("/api")','const f=fetch','const c=({}).constructor','const c=({})["constructor"]',
    'const {constructor:c}={}','import {jsx} from "react/jsx-runtime";jsx("iframe",{})','const u=import.meta.url'])
    expect(()=>scan(js,file)).toThrow('Layer guard')
  expect(()=>scan('import {jsx} from "react/jsx-runtime";import {Text} from "@mantine/core";const rows={a:1};const k="a";jsx("div",{children:rows[k]})',file)).not.toThrow()
})
