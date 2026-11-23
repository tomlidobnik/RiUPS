import { test } from 'node:test'
import assert from 'node:assert/strict'
import { prefixVariants } from './naming.js'
import { COMPOUND_CLASSES, FUNCTIONAL_GROUPS, SYSTEMATIC_NAMES } from '../data/naming.js'

test('prefixVariants: spremeni predpone v obeh besedah', () => {
  const variants = prefixVariants('divodikov oksid')
  assert.ok(variants.includes('vodikov oksid'))
  assert.ok(variants.includes('divodikov dioksid'))
  assert.ok(variants.includes('trivodikov oksid'))
  assert.ok(!variants.includes('divodikov oksid'))
  assert.equal(variants.length, 15)
})

test('prefixVariants: ena beseda', () => {
  assert.deepEqual(prefixVariants('dikisik').sort(), ['kisik', 'tetrakisik', 'trikisik'])
})

test('prefixVariants: ne odreže začetka besede, ki ni predpona', () => {
  assert.ok(prefixVariants('dušikov trihidrid').includes('didušikov hidrid'))
})

test('vsak razred spojin razen alkanov ima funkcionalno skupino', () => {
  for (const name of COMPOUND_CLASSES.filter((c) => c !== 'alkan')) assert.ok(FUNCTIONAL_GROUPS[name], name)
})

test('sistematična imena imajo vsaj 3 napačne različice', () => {
  for (const name of Object.values(SYSTEMATIC_NAMES)) assert.ok(prefixVariants(name).length >= 3, name)
})

test('prefixVariants: kratek koren (dijod)', () => {
  assert.deepEqual(prefixVariants('dijod').sort(), ['jod', 'tetrajod', 'trijod'])
})
