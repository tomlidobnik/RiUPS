export function parseFormula(id) {
  const counts = {}
  const add = (symbol, n) => {
    counts[symbol] = (counts[symbol] ?? 0) + n
  }
  const groupPattern = /\(([^)]+)\)(\d*)|([A-Z][a-z]?)(\d*)/g
  for (const [, group, groupN, symbol, n] of id.matchAll(groupPattern)) {
    if (group) {
      for (const [inner, count] of Object.entries(parseFormula(group))) add(inner, count * Number(groupN || 1))
    } else {
      add(symbol, Number(n || 1))
    }
  }
  return counts
}
