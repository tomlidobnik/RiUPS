const PREFIXES = ['tetra', 'tri', 'di', '']

const stripPrefix = (word) => {
  const prefix = PREFIXES.find((p) => p && word.startsWith(p) && word.length - p.length >= 3) ?? ''
  return word.slice(prefix.length)
}

export function prefixVariants(name) {
  const stems = name.split(' ').map(stripPrefix)
  let variants = ['']
  for (const stem of stems) {
    variants = variants.flatMap((start) => PREFIXES.map((prefix) => `${start}${start ? ' ' : ''}${prefix}${stem}`))
  }
  return [...new Set(variants)].filter((variant) => variant !== name)
}
