import { test } from 'node:test'
import assert from 'node:assert/strict'
import { itemsInRect, mergeSelection, normalizeRect, toggleSelection } from './selection.js'

const items = [
  { id: 'a', x: 10, y: 10 },
  { id: 'b', x: 50, y: 50 },
  { id: 'c', x: 200, y: 20 },
]

test('normalizeRect: deluje v vse smeri vlečenja', () => {
  assert.deepEqual(normalizeRect({ x: 100, y: 0 }, { x: 0, y: 60 }), { left: 0, top: 0, right: 100, bottom: 60 })
})

test('itemsInRect: izbere elemente, katerih središče je v pravokotniku', () => {
  assert.deepEqual(itemsInRect(items, normalizeRect({ x: 0, y: 0 }, { x: 60, y: 60 })), ['a', 'b'])
  assert.deepEqual(itemsInRect(items, normalizeRect({ x: 300, y: 300 }, { x: 250, y: 250 })), [])
})

test('toggleSelection: klik izbere samo en element, s Shift ga doda ali odstrani', () => {
  assert.deepEqual(toggleSelection(['a', 'b'], 'c', false), ['c'])
  assert.deepEqual(toggleSelection(['a'], 'b', true), ['a', 'b'])
  assert.deepEqual(toggleSelection(['a', 'b'], 'a', true), ['b'])
})

test('mergeSelection: s Shift doda k obstoječi izbiri brez podvajanja', () => {
  assert.deepEqual(mergeSelection(['a'], ['a', 'b'], true), ['a', 'b'])
  assert.deepEqual(mergeSelection(['a'], ['b'], false), ['b'])
})
