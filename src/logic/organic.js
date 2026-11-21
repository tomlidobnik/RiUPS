import { parseFormula } from './formula.js'

export function structureFormula({ chain, branches = [] }) {
  const counts = {}
  for (const label of [...chain, ...branches.map((branch) => branch.label)]) {
    for (const [symbol, n] of Object.entries(parseFormula(label))) counts[symbol] = (counts[symbol] ?? 0) + n
  }
  return counts
}

export function subscriptParts(label) {
  return [...label.matchAll(/(\D+)|(\d+)/g)].map(([, text, digits]) => ({ text: text ?? digits, sub: Boolean(digits) }))
}
