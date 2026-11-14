import { formatMolarMass, molarMass } from './molarMass.js'

export const QUIZ_LENGTH = 10
export const MIN_SUBSTANCES = 4
export const POINTS_PER_ANSWER = 10

const CHARACTER_OPTIONS = ['ionska spojina', 'polarna molekula', 'nepolarna molekula']

function characterOf(substance) {
  if (substance.bond === 'ionic') return 'ionska spojina'
  return substance.polarity === 'polar' ? 'polarna molekula' : 'nepolarna molekula'
}

function shuffle(items, random) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function withDistractors(answer, candidates, random) {
  const others = shuffle([...new Set(candidates)].filter((value) => value !== answer), random)
  return shuffle([answer, ...others.slice(0, 3)], random)
}

const QUESTION_TYPES = {
  formula: (substance, pool, random) => ({
    text: `Katera je formula snovi ${substance.name}?`,
    answer: substance.formula,
    options: withDistractors(substance.formula, pool.map((s) => s.formula), random),
  }),
  name: (substance, pool, random) => ({
    text: `Kako se imenuje snov ${substance.formula}?`,
    answer: substance.name,
    options: withDistractors(substance.name, pool.map((s) => s.name), random),
  }),
  character: (substance, _pool, random) => ({
    text: `Kaj velja za ${substance.formula}?`,
    answer: characterOf(substance),
    options: shuffle(CHARACTER_OPTIONS, random),
  }),
  mass: (substance, pool, random, atoms) => {
    const label = (s) => formatMolarMass(molarMass(s.id, atoms))
    return {
      text: `Kolikšna je molska masa ${substance.formula}?`,
      answer: label(substance),
      options: withDistractors(label(substance), pool.map(label), random),
    }
  },
}

export function createQuestion(substances, atoms, random = Math.random) {
  const substance = substances[Math.floor(random() * substances.length)]
  const types = Object.keys(QUESTION_TYPES)
  const type = types[Math.floor(random() * types.length)]
  return { type, substanceId: substance.id, ...QUESTION_TYPES[type](substance, substances, random, atoms) }
}

export function scoreAnswer(score, correct) {
  if (!correct) return { ...score, streak: 0 }
  const streak = score.streak + 1
  const bonus = streak >= 3 ? POINTS_PER_ANSWER / 2 : 0
  return { points: score.points + POINTS_PER_ANSWER + bonus, streak }
}

export const BEST_SCORE_KEY = 'atomics:quiz-best'

export function loadBestScore(storage) {
  try {
    const value = Number(storage?.getItem(BEST_SCORE_KEY))
    return Number.isFinite(value) ? value : 0
  } catch {
    return 0
  }
}

export function saveBestScore(storage, points) {
  try {
    storage?.setItem(BEST_SCORE_KEY, String(points))
  } catch {
    return
  }
}
