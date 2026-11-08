import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatMolarMass, molarMass } from './molarMass.js'

const atoms = [
  { symbol: 'H', mass: 1.008 },
  { symbol: 'O', mass: 16.0 },
  { symbol: 'Ca', mass: 40.08 },
  { symbol: 'S', mass: 32.06 },
]

test('molarMass: voda', () => {
  assert.equal(molarMass('H2O', atoms), 18.02)
})

test('molarMass: oklepaji in več elementov', () => {
  assert.equal(molarMass('Ca(OH)2', atoms), 74.1)
  assert.equal(molarMass('H2SO4', atoms), 98.08)
})

test('molarMass: neznan element vrne null', () => {
  assert.equal(molarMass('NaCl', atoms), null)
})

test('formatMolarMass: slovenski zapis', () => {
  assert.equal(formatMolarMass(18.02), '18,02 g/mol')
  assert.equal(formatMolarMass(null), null)
})
