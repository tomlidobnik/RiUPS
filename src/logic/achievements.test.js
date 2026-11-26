import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ACHIEVEMENTS, unlockedAchievements } from './achievements.js'
import { STAGES } from '../data/stages.js'

const at = (ids, start = 0, step = 1000) => ids.map((id, i) => ({ id, discoveredAt: start + i * step }))

test('unlockedAchievements: brez odkritij ni dosežkov', () => {
  assert.deepEqual(unlockedAchievements([]), [])
})

test('unlockedAchievements: prva snov', () => {
  assert.deepEqual(unlockedAchievements(at(['H2'], 0, 0)), ['first'])
})

test('unlockedAchievements: dokončana stopnja', () => {
  const ids = unlockedAchievements(at(STAGES[0].substances, 0, 10 * 60 * 1000))
  assert.deepEqual(ids, ['first', 'elements'])
})

test('unlockedAchievements: halogeni in halogenidi', () => {
  const ids = unlockedAchievements(at(STAGES[4].substances, 0, 10 * 60 * 1000))
  assert.deepEqual(ids, ['first', 'halides'])
})

test('unlockedAchievements: hitri kemik samo v 5 minutah', () => {
  const five = ['H2', 'O2', 'N2', 'Cl2', 'H2O']
  assert.ok(unlockedAchievements(at(five, 0, 60 * 1000)).includes('quick'))
  assert.ok(!unlockedAchievements(at(five, 0, 2 * 60 * 1000)).includes('quick'))
})

test('unlockedAchievements: fragmenti in skrita snov', () => {
  const isFragment = (id) => ['OH', 'CH', 'CH2'].includes(id)
  const ids = unlockedAchievements(at(['OH', 'CH', 'CH2', 'SO3'], 0, 10 * 60 * 1000), isFragment)
  assert.ok(ids.includes('fragments'))
  assert.ok(ids.includes('secret'))
})

test('ACHIEVEMENTS: unikatni ID-ji', () => {
  assert.equal(new Set(ACHIEVEMENTS.map((a) => a.id)).size, ACHIEVEMENTS.length)
})
