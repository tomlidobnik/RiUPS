import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bondFromDifference, describeElectronegativity, electronegativityDifference } from './electronegativity.js'

const atoms = [
  { symbol: 'H', electronegativity: 2.2 },
  { symbol: 'O', electronegativity: 3.44 },
  { symbol: 'Cl', electronegativity: 3.16 },
  { symbol: 'Na', electronegativity: 0.93 },
]

test('electronegativityDifference: molekula elementa ima 0', () => {
  assert.equal(electronegativityDifference('Cl2', atoms), 0)
})

test('electronegativityDifference: največja razlika med elementi', () => {
  assert.equal(electronegativityDifference('H2O', atoms), 1.24)
  assert.equal(electronegativityDifference('NaOH', atoms), 2.51)
})

test('electronegativityDifference: neznan element vrne null', () => {
  assert.equal(electronegativityDifference('CO', atoms), null)
})

test('bondFromDifference: meje 0,4 in 1,7', () => {
  assert.equal(bondFromDifference(0), 'nepolarna kovalentna')
  assert.equal(bondFromDifference(0.39), 'nepolarna kovalentna')
  assert.equal(bondFromDifference(0.4), 'polarna kovalentna')
  assert.equal(bondFromDifference(1.7), 'ionska')
  assert.equal(bondFromDifference(null), null)
})

test('describeElectronegativity: besedilo za dnevnik', () => {
  assert.equal(describeElectronegativity('NaCl', atoms), 'ΔEN = 2,23 → ionska vez')
  assert.equal(describeElectronegativity('CO', atoms), null)
})
