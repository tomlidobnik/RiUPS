import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { availableTypes, createQuestion, loadBestScore, saveBestScore, scoreAnswer } from './quiz.js'
import { FUNCTIONAL_GROUPS } from '../data/naming.js'

const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const atoms = load('../data/atoms.json')
const organic = load('../data/organic.json')

const substances = [
  { id: 'H2O', formula: 'H₂O', name: 'voda', bond: 'covalent', polarity: 'polar' },
  { id: 'NaCl', formula: 'NaCl', name: 'natrijev klorid', bond: 'ionic', polarity: null },
  { id: 'CO2', formula: 'CO₂', name: 'ogljikov dioksid', bond: 'covalent', polarity: 'nonpolar' },
  { id: 'HCl', formula: 'HCl', name: 'vodikov klorid', bond: 'covalent', polarity: 'polar' },
  { id: 'H2', formula: 'H₂', name: 'vodik', bond: 'covalent', polarity: 'nonpolar' },
]

const ctx = { substances, atoms, organic }
const first = () => 0

test('createQuestion: pri vseh vrstah je odgovor med različnimi možnostmi', () => {
  for (const type of availableTypes('vse', ctx)) {
    for (let i = 0; i < 30; i++) {
      const question = createQuestion('vse', ctx, Math.random, type)
      assert.ok(question.options.includes(question.answer), type)
      assert.equal(new Set(question.options).size, question.options.length, type)
      assert.ok(question.options.length >= 3 && question.options.length <= 4, type)
    }
  }
})

test('availableTypes: teme in pogoji', () => {
  assert.ok(availableTypes('organska', ctx).every((t) => ['organicName', 'organicClass', 'functionalGroup', 'trivialName'].includes(t)))
  assert.ok(!availableTypes('anorganska', ctx).includes('organicName'))
  const empty = { substances: [], atoms, organic }
  assert.deepEqual(availableTypes('anorganska', empty), ['elementSymbol', 'electronegativity'])
  assert.equal(availableTypes('vse', empty).length, 6)
})

test('createQuestion: formula snovi', () => {
  const question = createQuestion('vse', ctx, first, 'formula')
  assert.equal(question.text, 'Katera je formula snovi voda?')
  assert.equal(question.answer, 'H₂O')
})

test('createQuestion: CO₂ je nepolarna molekula', () => {
  const question = createQuestion('vse', { ...ctx, substances: [substances[2]] }, first, 'character')
  assert.equal(question.answer, 'nepolarna molekula')
})

test('createQuestion: molska masa', () => {
  assert.equal(createQuestion('vse', ctx, first, 'mass').answer, '18,02 g/mol')
})

test('createQuestion: sistematično ime vode', () => {
  const question = createQuestion('vse', ctx, first, 'systematic')
  assert.equal(question.text, 'Katero je sistematično ime snovi voda (H₂O)?')
  assert.equal(question.answer, 'divodikov oksid')
  assert.ok(question.options.every((o) => o.endsWith('oksid')))
})

test('createQuestion: element z največjo elektronegativnostjo', () => {
  const question = createQuestion('vse', ctx, first, 'electronegativity')
  const enOf = new Map(atoms.map((a) => [a.name, a.electronegativity]))
  const max = Math.max(...question.options.map((o) => enOf.get(o)))
  assert.equal(enOf.get(question.answer), max)
})

test('createQuestion: poimenovanje organske spojine s strukturo, napačni odgovori iz iste skupine', () => {
  const question = createQuestion('organska', ctx, first, 'organicName')
  assert.equal(question.structure.id, 'metan')
  assert.equal(question.answer, 'metan')
  const alkanes = organic.filter((c) => c.class === 'alkan').map((c) => c.name)
  assert.ok(question.options.every((o) => alkanes.includes(o)))
})

test('createQuestion: funkcionalna skupina alkohola', () => {
  const etanol = organic.find((c) => c.id === 'etanol')
  const question = createQuestion('organska', { ...ctx, organic: [etanol] }, first, 'functionalGroup')
  assert.equal(question.answer, FUNCTIONAL_GROUPS.alkohol)
  assert.equal(question.options.length, 4)
})

test('createQuestion: trivialno ime → sistematično', () => {
  const ocetna = organic.find((c) => c.id === 'etanojska-kislina')
  const question = createQuestion('organska', { ...ctx, organic: [ocetna, ...organic] }, first, 'trivialName')
  assert.equal(question.text, 'Katero je sistematično ime za ocetna kislina?')
  assert.equal(question.answer, 'etanojska kislina')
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
