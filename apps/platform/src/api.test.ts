import { test, expect } from 'bun:test'
import { where } from './api'
import { queryString } from './client'
import type { DataConfig } from './data'

const data: DataConfig = {
  page_limit: 100, rate_limit_per_minute: 100, roles: { viewer: ['read'] },
  tables: {
    fleets: { fields: { name: { type: 'text', required: true } } },
    trucks: { fields: { name: { type: 'text' }, fleet_id: { type: 'ref', table: 'fleets' }, dispatcher: { type: 'text' } } },
    invoices: { fields: { truck_id: { type: 'ref', table: 'trucks' }, date: { type: 'date' }, gallons: { type: 'number' } } },
  },
}
const sam = { trucks: { dispatcher: 'Sam' } }
const q = (s: string) => new URLSearchParams(s)

test('mine=1 applies the viewer scope to the table and through refs; an empty scope is everything', () => {
  expect(where(data, 'trucks', q('mine=1'), sam)).toEqual({ sql: ' WHERE dispatcher = ?', binds: ['Sam'] })
  expect(where(data, 'invoices', q('mine=1&from=2026-12-01'), sam)).toEqual({
    sql: ' WHERE truck_id IN (SELECT id FROM trucks WHERE dispatcher = ?) AND date >= ?', binds: ['Sam', '2026-12-01']
  })
  expect(where(data, 'invoices', q('mine=1'), {})).toEqual({ sql: '', binds: [] })
  // A scope on a table two refs away still reaches the rows.
  expect(where(data, 'invoices', q('mine=1'), { fleets: { name: 'North' } })).toEqual({
    sql: ' WHERE truck_id IN (SELECT id FROM trucks WHERE fleet_id IN (SELECT id FROM fleets WHERE name = ?))', binds: ['North']
  })
})

test('without mine the scope is not applied; bad filters are refused', () => {
  expect(where(data, 'trucks', q('dispatcher=Rae'), sam)).toEqual({ sql: ' WHERE dispatcher = ?', binds: ['Rae'] })
  expect(() => where(data, 'trucks', q('mine=yes'), sam)).toThrow('Bad mine')
  expect(() => where(data, 'trucks', q('secret=1'), sam)).toThrow('Unknown filter')
  expect(() => where(data, 'invoices', q('from=yesterday'), sam)).toThrow('Bad from')
})

test('the client sends mine: true as mine=1 and drops empty filters', () => {
  expect(queryString({ mine: true, from: '2026-12-01', to: undefined, dispatcher: '' })).toBe('mine=1&from=2026-12-01')
  expect(queryString({ mine: false, truck_id: 3 })).toBe('truck_id=3')
})
