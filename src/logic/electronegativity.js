import { parseFormula } from './formula.js'

export function electronegativityDifference(id, atoms) {
  const enOf = new Map(atoms.map((atom) => [atom.symbol, atom.electronegativity]))
  const values = Object.keys(parseFormula(id)).map((symbol) => enOf.get(symbol))
  if (values.length === 0 || values.some((value) => value == null)) return null
  return Math.round((Math.max(...values) - Math.min(...values)) * 100) / 100
}

export function bondFromDifference(delta) {
  if (delta == null) return null
  if (delta < 0.4) return 'nepolarna kovalentna'
  if (delta < 1.7) return 'polarna kovalentna'
  return 'ionska'
}

export function describeElectronegativity(id, atoms) {
  const delta = electronegativityDifference(id, atoms)
  if (delta == null) return null
  return `ΔEN = ${delta.toLocaleString('sl-SI', { minimumFractionDigits: 2 })} → ${bondFromDifference(delta)} vez`
}
