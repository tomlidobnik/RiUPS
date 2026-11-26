import { STAGES } from '../data/stages.js'

const QUICK_COUNT = 5
const QUICK_WINDOW_MS = 5 * 60 * 1000

const stageDone = (index) => (found) => STAGES[index].substances.every((id) => found.has(id))

function quickChemist(discoveries) {
  const times = discoveries.map((d) => d.discoveredAt).sort((a, b) => a - b)
  return times.some((time, i) => i + QUICK_COUNT - 1 < times.length && times[i + QUICK_COUNT - 1] - time <= QUICK_WINDOW_MS)
}

export const ACHIEVEMENTS = [
  { id: 'first', name: 'Prva reakcija', description: 'Odkrij prvo snov.', check: (found) => found.size >= 1 },
  { id: 'elements', name: 'Elementarno', description: 'Odkrij vse molekule elementov.', check: stageDone(0) },
  { id: 'covalent', name: 'Mojster kovalentne vezi', description: 'Odkrij vse preproste spojine.', check: stageDone(1) },
  { id: 'ionic', name: 'Ionski kristal', description: 'Odkrij vse ionske spojine.', check: stageDone(2) },
  { id: 'acids', name: 'Kislo-bazični laborant', description: 'Odkrij vse kisline in baze.', check: stageDone(3) },
  { id: 'halides', name: 'Lovec na halogene', description: 'Odkrij vse halogene in halogenide.', check: stageDone(4) },
  { id: 'fragments', name: 'Korak za korakom', description: 'Odkrij 3 nestabilne fragmente.', check: (found, _discoveries, isFragment) => [...found].filter(isFragment).length >= 3 },
  { id: 'quick', name: 'Hitri kemik', description: 'Odkrij 5 snovi v 5 minutah.', check: (_found, discoveries) => quickChemist(discoveries) },
  { id: 'secret', name: 'Skrita snov', description: 'Odkrij snov, ki ni na seznamu stopenj.', check: (found) => found.has('SO3') },
]

export function unlockedAchievements(discoveries, isFragment = () => false) {
  const found = new Set(discoveries.map((d) => d.id))
  return ACHIEVEMENTS.filter((achievement) => achievement.check(found, discoveries, isFragment)).map((a) => a.id)
}
