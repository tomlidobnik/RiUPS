import { parseFormula } from './formula.js'

export function molarMass(id, atoms) {
  const massOf = new Map(atoms.map((atom) => [atom.symbol, atom.mass]))
  let total = 0
  for (const [symbol, count] of Object.entries(parseFormula(id))) {
    if (!massOf.has(symbol)) return null
    total += massOf.get(symbol) * count
  }
  return Math.round(total * 100) / 100
}

export function formatMolarMass(value) {
  return value == null ? null : `${value.toLocaleString('sl-SI', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} g/mol`
}
