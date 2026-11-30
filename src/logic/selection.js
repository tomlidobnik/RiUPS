export function normalizeRect(from, to) {
  return {
    left: Math.min(from.x, to.x),
    top: Math.min(from.y, to.y),
    right: Math.max(from.x, to.x),
    bottom: Math.max(from.y, to.y),
  }
}

export function itemsInRect(items, rect) {
  return items
    .filter((item) => item.x >= rect.left && item.x <= rect.right && item.y >= rect.top && item.y <= rect.bottom)
    .map((item) => item.id)
}

export function toggleSelection(selected, id, additive) {
  if (!additive) return [id]
  return selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]
}

export function mergeSelection(selected, ids, additive) {
  return additive ? [...new Set([...selected, ...ids])] : ids
}
