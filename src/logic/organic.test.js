import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseFormula } from './formula.js'
import { structureFormula, subscriptParts } from './organic.js'

const organic = JSON.parse(readFileSync(new URL('../data/organic.json', import.meta.url), 'utf8'))

test('structureFormula: sešteje atome verige in stranskih skupin', () => {
  assert.deepEqual(structureFormula({ chain: ['CH3', 'CH', 'CH3'], branches: [{ at: 1, label: 'OH' }] }), { C: 3, H: 8, O: 1 })
})

for (const compound of organic) {
  test(`zgradba ${compound.name} ustreza molekulski formuli ${compound.molecular}`, () => {
    assert.deepEqual(structureFormula(compound), parseFormula(compound.molecular))
  })
}

test('organske spojine imajo unikatne ID-je in imena', () => {
  assert.equal(new Set(organic.map((c) => c.id)).size, organic.length)
  assert.equal(new Set(organic.map((c) => c.name)).size, organic.length)
})

test('vezi in stranske skupine se sklicujejo na obstoječe člene verige', () => {
  for (const { name, chain, bonds = [], branches = [] } of organic) {
    assert.ok(bonds.length === 0 || bonds.length === chain.length - 1, name)
    for (const branch of branches) assert.ok(branch.at >= 0 && branch.at < chain.length, name)
  }
})

test('subscriptParts: števke postanejo indeksi', () => {
  assert.deepEqual(subscriptParts('CH3'), [{ text: 'CH', sub: false }, { text: '3', sub: true }])
  assert.deepEqual(subscriptParts('OH'), [{ text: 'OH', sub: false }])
})
