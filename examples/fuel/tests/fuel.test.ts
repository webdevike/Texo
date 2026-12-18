// The fleet fuel app on the platform, no network: the generated API on bun:sqlite (migrations + seed), the shipped
// pages and themes through the guard, and the Promote rewrite step with a stand-in agent.
import { test, expect } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createTableApi } from '@texo/platform/api'
import { createGuard } from '@texo/platform/guard'
import { memoryD1 } from '@texo/platform/testing'
import { promoteCandidate, type Agent } from '@texo/platform/watch'
import app from '../texo.app'
import { config } from '../config/tables.gen'

const appDir = new URL('..', import.meta.url).pathname
const read = (path: string) => readFileSync(appDir + path, 'utf8')
const guard = createGuard(app)
const db = memoryD1(appDir)
const tableApi = createTableApi(app, config)
async function get<T>(user: string, path: string): Promise<T> {
  const res = await tableApi(new Request('https://app.test/api/t/' + path, { headers: { 'X-User': user } }), db, path.split('?')[0]!)
  expect(res.status).toBe(200)
  return res.json() as Promise<T>
}
const url = (path: string, query: string) => `${path}?${query}`
type Page<T> = { rows: T[], total: number }
type Truck = { id: number, dispatcher: string }
type Invoice = { id: number, truck_id: number }
type Sum = { key: number, count: number, savings: number }

// tableApi takes the path after /api/t/ and reads the query from the request URL.
const list = <T>(user: string, table: string, query = '') => get<Page<T>>(user, url(table, query))

test("mine: the owner sees all 12 trucks, a dispatcher only the trucks he dispatches", async () => {
  const all = await list<Truck>('dana', 'trucks')
  expect(all.total).toBe(12)
  expect((await list<Truck>('dana', 'trucks', 'mine=1')).total).toBe(12)
  const samIds = all.rows.filter(t => t.dispatcher === 'Sam').map(t => t.id)
  expect(samIds.length).toBeGreaterThan(0)
  const sam = await list<Truck>('sam', 'trucks', 'mine=1')
  expect(sam.total).toBe(samIds.length)
  expect(sam.rows.map(t => t.id).sort()).toEqual(samIds.sort())
})

test("mine on invoices follows the truck scope, for lists and sums", async () => {
  const trucks = (await list<Truck>('dana', 'trucks')).rows
  const samIds = new Set(trucks.filter(t => t.dispatcher === 'Sam').map(t => t.id))
  const byTruck = await get<Sum[]>('dana', url('invoices/sum', 'by=truck_id'))
  const samInvoices = byTruck.filter(s => samIds.has(s.key)).reduce((n, s) => n + s.count, 0)

  const mine = await list<Invoice>('sam', 'invoices', 'mine=1&limit=100')
  expect(mine.total).toBe(samInvoices)
  expect(mine.rows.every(i => samIds.has(i.truck_id))).toBe(true)
  expect((await list<Invoice>('dana', 'invoices', 'mine=1')).total).toBe(byTruck.reduce((n, s) => n + s.count, 0))

  const samSum = await get<Sum[]>('sam', url('invoices/sum', 'by=truck_id&mine=1'))
  expect(samSum.map(s => s.key).sort()).toEqual([...samIds].sort())
  // Without mine a dispatcher still reads the shared data: scope is a view, not a permission.
  expect((await list<Invoice>('sam', 'invoices')).total).toBeGreaterThan(samInvoices)
})

test('the shipped pages and themes pass the guard; every base page works for every viewer', () => {
  for (const layer of ['base', ...Object.keys(app.users)])
    for (const path of guard.layerFiles(layer).filter(p => !p.endsWith('.md'))) {
      let source: string
      try { source = read(path) } catch { continue }
      expect(guard.checkSource(path, source)).toBe(source)
    }
  for (const page of app.pages) expect(guard.checkViewerNeutral(read(`base/${page}.tsx`), 'dana')).toEqual([])
  for (const page of app.pages) expect(guard.checkViewerNeutral(read(`base/${page}.tsx`), 'sam')).toEqual([])
})

test("theme.json with a raw color is refused with the token's allowed values", () => {
  expect(() => guard.checkSource('users/dana/theme.json', '{"preset":"calm","primaryColor":"#ff00aa"}'))
    .toThrow(/users\/dana\/theme\.json: "primaryColor" is "#ff00aa"; allowed: "blue", .*"cyan"/)
})

const promotedAtHead = read('tests/fixtures/promoted-invoices-head.tsx.txt')

test("Sam's promoted Invoices (as shipped before the fix) is refused as the team default", () => {
  const problems = guard.checkViewerNeutral(promotedAtHead, 'sam')
  expect(problems.some(p => p.includes(`useRows('trucks', …) filters "dispatcher" by the signed-in user`))).toBe(true)
  expect(problems.some(p => p.includes(`author's name "Sam"`))).toBe(true)
})

test('Promote copies a viewer-neutral page as written and sends any other page to the agent for a rewrite', () => {
  const fixed = read('base/Invoices.tsx')
  const unused: Agent = () => { throw Error('agent called') }
  expect(promoteCandidate(guard, 'sam', 'Invoices', fixed, unused)).toEqual({ files: { 'base/Invoices.tsx': fixed }, rewritten: false, problems: [] })

  const inputs: string[] = []
  const rewriter: Agent = (input, allowed) => { inputs.push(input); return [{ path: allowed[0]!, source: fixed }] }
  const result = promoteCandidate(guard, 'sam', 'Invoices', promotedAtHead, rewriter)
  expect(result.rewritten).toBe(true)
  expect(result.files).toEqual({ 'base/Invoices.tsx': fixed })
  expect(inputs[0]).toContain('filters "dispatcher" by the signed-in user')
  expect(inputs[0]).toContain('mine: true')

  const stubborn: Agent = (_input, allowed) => [{ path: allowed[0]!, source: promotedAtHead }]
  expect(() => promoteCandidate(guard, 'sam', 'Invoices', promotedAtHead, stubborn)).toThrow('still filters on its author')
})
