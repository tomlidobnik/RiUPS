import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createQuestion, loadBestScore, saveBestScore, scoreAnswer } from './quiz.js'

const atoms = [
  { symbol: 'H', mass: 1.008 },
  { symbol: 'O', mass: 16.0 },
  { symbol: 'Na', mass: 22.99 },
  { symbol: 'Cl', mass: 35.45 },
  { symbol: 'C', mass: 12.01 },
]

const substances = [
  { id: 'H2O', formula: 'H₂O', name: 'voda', bond: 'covalent', polarity: 'polar' },
  { id: 'NaCl', formula: 'NaCl', name: 'natrijev klorid', bond: 'ionic', polarity: null },
  { id: 'CO2', formula: 'CO₂', name: 'ogljikov dioksid', bond: 'covalent', polarity: 'nonpolar' },
  { id: 'HCl', formula: 'HCl', name: 'vodikov klorid', bond: 'covalent', polarity: 'polar' },
  { id: 'H2', formula: 'H₂', name: 'vodik', bond: 'covalent', polarity: 'nonpolar' },
]

function sequence(...values) {
  let i = 0
  return () => values[i++ % values.length]
}

test('createQuestion: odgovor je med 4 različnimi možnostmi', () => {
  for (let i = 0; i < 50; i++) {
    const question = createQuestion(substances, atoms)
    assert.ok(question.options.includes(question.answer))
    assert.equal(new Set(question.options).size, question.options.length)
    assert.ok(question.options.length >= 3 && question.options.length <= 4)
  }
})

test('createQuestion: vprašanje o formuli', () => {
  const question = createQuestion(substances, atoms, sequence(0, 0, 0.5))
  assert.equal(question.type, 'formula')
  assert.equal(question.text, 'Katera je formula snovi voda?')
  assert.equal(question.answer, 'H₂O')
})

test('createQuestion: CO₂ je nepolarna molekula', () => {
  const question = createQuestion(substances, atoms, sequence(0.4, 0.5, 0.1))
  assert.equal(question.type, 'character')
  assert.equal(question.answer, 'nepolarna molekula')
})

test('createQuestion: ionska spojina', () => {
  const question = createQuestion(substances, atoms, sequence(0.2, 0.5, 0.1))
  assert.equal(question.answer, 'ionska spojina')
})

test('createQuestion: molska masa', () => {
  const question = createQuestion(substances, atoms, sequence(0, 0.9, 0.1))
  assert.equal(question.type, 'mass')
  assert.equal(question.answer, '18,02 g/mol')
})

test('scoreAnswer: točke, niz in bonus od 3. zaporednega odgovora', () => {
  let score = { points: 0, streak: 0 }
  score = scoreAnswer(score, true)
  score = scoreAnswer(score, true)
  assert.deepEqual(score, { points: 20, streak: 2 })
  score = scoreAnswer(score, true)
  assert.deepEqual(score, { points: 35, streak: 3 })
  score = scoreAnswer(score, false)
  assert.deepEqual(score, { points: 35, streak: 0 })
})

test('loadBestScore / saveBestScore', () => {
  const data = new Map()
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
  assert.equal(loadBestScore(storage), 0)
  saveBestScore(storage, 85)
  assert.equal(loadBestScore(storage), 85)
  assert.equal(loadBestScore(undefined), 0)
})
