import { test, expect } from 'bun:test'
import type { TexoAppConfig } from './app'
import { scan } from './build'
import { createGuard } from './guard'

const app: TexoAppConfig = {
  name: 'demo', title: 'Demo', description: 'Demo app.', workersSubdomain: 'example', secrets: '/dev/null/', pages: ['Overview', 'Invoices'],
  apiModule: '@demo/api',
  users: {
    dana: { name: 'Dana', title: 'owner', role: 'admin', scope: {}, scopeLabel: 'everything' },
    sam: { name: 'Sam', title: 'dispatcher', role: 'editor', scope: { trucks: { dispatcher: 'Sam' } }, scopeLabel: 'trucks you dispatch' },
  },
}
const guard = createGuard(app)
const page = (body: string) => `import { useMe, useRows, useSum } from '@demo/api'\nexport default function Invoices(){\n${body}\nreturn null\n}`

test('a user may only touch their own layer', () => {
  expect(() => guard.checkPaths(['users/sam/Invoices.tsx', 'users/sam/theme.json'], 'sam')).not.toThrow()
  for (const path of ['alchemy.run.ts', 'worker.gen.ts', 'config/tables.yaml', 'base/Overview.tsx', 'users/dana/Overview.tsx', 'users/sam/../../worker.ts', 'users/sam/helper.ts', 'users/sam/Trucks.tsx'])
    expect(() => guard.checkPaths(['users/sam/Overview.tsx', path], 'sam')).toThrow('Layer guard')
  expect(() => guard.checkPaths(['base/Invoices.tsx'], 'base')).not.toThrow()
  expect(() => guard.layerFiles('mallory')).toThrow('Unknown layer')
})

test('imports are allowlisted and active content is refused', () => {
  const ok = "import {BaseText} from '@texo/ui'\nimport {useDisclosure} from '@mantine/hooks'\nimport {useRows} from '@demo/api'\nexport default function Overview(){return <BaseText>{1}</BaseText>}"
  expect(guard.checkSource('users/dana/Overview.tsx', ok)).toBe(ok)
  for (const bad of ["import x from 'react'", "import '../../worker'", "import x from 'lodash'", "import x from '@other/api'", "const m=import('x')", '<div dangerouslySetInnerHTML={{__html:""}}/>', '<script src="x"/>'])
    expect(() => guard.checkSource('users/dana/Overview.tsx', ok + '\n' + bad)).toThrow('Layer guard')
  const file = process.cwd() + '/users/dana/Overview.tsx'
  for (const js of ['window.fetch("/api")', 'const f=fetch', 'const c=({}).constructor', 'const c=({})["constructor"]',
    'const {constructor:c}={}', 'import {jsx} from "react/jsx-runtime";jsx("iframe",{})', 'const u=import.meta.url'])
    expect(() => scan(js, file)).toThrow('Layer guard')
  expect(() => scan('import {jsx} from "react/jsx-runtime";import {Text} from "@mantine/core";const rows={a:1};const k="a";jsx("div",{children:rows[k]})', file)).not.toThrow()
})

test('theme files must be Texo tokens', () => {
  expect(guard.checkSource('users/dana/theme.json', '{"preset":"calm","primaryColor":"grape","radius":"round"}')).toContain('grape')
  expect(() => guard.checkSource('users/dana/theme.json', '{"preset":"calm","primaryColor":"#ff00aa"}')).toThrow(/primaryColor.*allowed: .*"grape"/)
  expect(() => guard.checkSource('users/dana/theme.json', '{"preset":"default","overrides":{"colorScheme":"dark"}}')).toThrow(/Unknown token "overrides"/)
  expect(() => guard.checkSource('users/dana/theme.json', '{"preset":')).toThrow('not valid JSON')
})

test('queries on the signed-in user or a user name are not viewer-neutral', () => {
  const tainted = [
    "const me = useMe()\nconst {data} = useRows('trucks', {dispatcher: me.name})",
    "const {name} = useMe()\nconst {data} = useRows('trucks', {dispatcher: name})",
    "const me = useMe()\nconst who = me?.name ?? 'x'\nconst dispatcher = who\nconst {data} = useRows('trucks', {dispatcher})",
    "const {data} = useSum('invoices', 'supplier', {dispatcher: useMe().id})",
    "const {data} = useRows('trucks', {dispatcher: 'Dana'})",
    "const q = {dispatcher: 'sam'}\nconst {data} = useRows('trucks', q)",
  ]
  for (const body of tainted) expect(guard.checkViewerNeutral(page(body), 'dana').length).toBeGreaterThan(0)
  const problems = guard.checkViewerNeutral(page("const me = useMe()\nconst {data} = useRows('trucks', {dispatcher: me.name})"), 'dana')
  expect(problems[0]).toContain('"dispatcher"')
  expect(problems[0]).toContain('mine: true')
})

test("the author's name written into a page is not viewer-neutral; other names in copy are", () => {
  expect(guard.checkViewerNeutral(page("const label = 'Trucks Sam dispatches'"), 'sam')).toHaveLength(1)
  expect(guard.checkViewerNeutral(`export default function P(){ return <p>Sam's trucks</p> }`, 'sam')).toHaveLength(1)
  expect(guard.checkViewerNeutral(`export default function P(){ return <p>Sample: Dana's view</p> }`, 'sam')).toEqual([])
})

test('a page scoped with {mine: true} and described with scopeLabel is viewer-neutral', () => {
  const neutral = page([
    'const me = useMe()',
    "const {data: trucks = []} = useRows('trucks', {mine: true})",
    "const {data: invoices = []} = useRows('invoices', {mine: true, from: '2026-12-01', truck_id: trucks[0]?.id})",
    "const {data: bySupplier = []} = useSum('invoices', 'supplier', {mine: true})",
    'const label = `${trucks.length} ${me.scopeLabel}, hello ${me.name}`',
  ].join('\n'))
  expect(guard.checkViewerNeutral(neutral, 'sam')).toEqual([])
})
