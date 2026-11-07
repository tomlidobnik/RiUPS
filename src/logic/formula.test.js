import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseFormula } from './formula.js'

test('parseFormula: preprosta formula', () => {
  assert.deepEqual(parseFormula('H2O'), { H: 2, O: 1 })
  assert.deepEqual(parseFormula('NaCl'), { Na: 1, Cl: 1 })
  assert.deepEqual(parseFormula('H2SO4'), { H: 2, S: 1, O: 4 })
})

test('parseFormula: oklepaji', () => {
  assert.deepEqual(parseFormula('Ca(OH)2'), { Ca: 1, O: 2, H: 2 })
})

test('parseFormula: posamezen atom', () => {
  assert.deepEqual(parseFormula('Mg'), { Mg: 1 })
})
