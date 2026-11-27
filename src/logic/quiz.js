import { COMPOUND_CLASSES, FUNCTIONAL_GROUPS, SYSTEMATIC_NAMES } from '../data/naming.js'
import { formatMolarMass, molarMass } from './molarMass.js'
import { prefixVariants } from './naming.js'

export const QUIZ_LENGTH = 10
export const MIN_SUBSTANCES = 4
export const POINTS_PER_ANSWER = 10

export const TOPICS = {
  vse: 'Vse teme',
  anorganska: 'Anorganske snovi in elementi',
  organska: 'Organske spojine',
}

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

const pick = (items, random) => items[Math.floor(random() * items.length)]

function withDistractors(answer, candidates, random) {
  const others = [...new Set(candidates)].filter((value) => value !== answer).slice(0, 3)
  return shuffle([answer, ...others], random)
}

function similarFirst(compound, organic, random) {
  const others = organic.filter((c) => c.id !== compound.id)
  return [
    ...shuffle(others.filter((c) => c.class === compound.class), random),
    ...shuffle(others.filter((c) => c.class !== compound.class), random),
  ]
}

const hasSystematicName = (s) => SYSTEMATIC_NAMES[s.id] && SYSTEMATIC_NAMES[s.id] !== s.name
const enoughSubstances = (ctx) => ctx.substances.length >= MIN_SUBSTANCES

const QUESTION_TYPES = {
  formula: {
    topic: 'anorganska',
    available: enoughSubstances,
    create: ({ substances }, random) => {
      const s = pick(substances, random)
      return {
        text: `Katera je formula snovi ${s.name}?`,
        answer: s.formula,
        options: withDistractors(s.formula, shuffle(substances, random).map((o) => o.formula), random),
      }
    },
  },
  name: {
    topic: 'anorganska',
    available: enoughSubstances,
    create: ({ substances }, random) => {
      const s = pick(substances, random)
      return {
        text: `Kako se imenuje snov ${s.formula}?`,
        answer: s.name,
        options: withDistractors(s.name, shuffle(substances, random).map((o) => o.name), random),
      }
    },
  },
  character: {
    topic: 'anorganska',
    available: (ctx) => ctx.substances.length > 0,
    create: ({ substances }, random) => {
      const s = pick(substances, random)
      return { text: `Kaj velja za ${s.formula}?`, answer: characterOf(s), options: shuffle(CHARACTER_OPTIONS, random) }
    },
  },
  mass: {
    topic: 'anorganska',
    available: enoughSubstances,
    create: ({ substances, atoms }, random) => {
      const label = (s) => formatMolarMass(molarMass(s.id, atoms))
      const s = pick(substances, random)
      return {
        text: `Kolikšna je molska masa ${s.formula}?`,
        answer: label(s),
        options: withDistractors(label(s), shuffle(substances, random).map(label), random),
      }
    },
  },
  systematic: {
    topic: 'anorganska',
    available: (ctx) => ctx.substances.some(hasSystematicName),
    create: ({ substances }, random) => {
      const s = pick(substances.filter(hasSystematicName), random)
      const answer = SYSTEMATIC_NAMES[s.id]
      return {
        text: `Katero je sistematično ime snovi ${s.name} (${s.formula})?`,
        answer,
        options: withDistractors(answer, shuffle(prefixVariants(answer), random), random),
      }
    },
  },
  elementSymbol: {
    topic: 'anorganska',
    available: (ctx) => ctx.atoms.length >= 4,
    create: ({ atoms }, random) => {
      const atom = pick(atoms, random)
      return {
        text: `Kateri je simbol elementa ${atom.name}?`,
        answer: atom.symbol,
        options: withDistractors(atom.symbol, shuffle(atoms, random).map((a) => a.symbol), random),
      }
    },
  },
  electronegativity: {
    topic: 'anorganska',
    available: (ctx) => ctx.atoms.length >= 4,
    create: ({ atoms }, random) => {
      const byEn = new Map()
      for (const atom of shuffle(atoms, random)) if (!byEn.has(atom.electronegativity)) byEn.set(atom.electronegativity, atom)
      const chosen = [...byEn.values()].slice(0, 4)
      const best = chosen.reduce((a, b) => (b.electronegativity > a.electronegativity ? b : a))
      return {
        text: 'Kateri element ima največjo elektronegativnost?',
        answer: best.name,
        options: shuffle(chosen.map((a) => a.name), random),
      }
    },
  },
  organicName: {
    topic: 'organska',
    available: (ctx) => ctx.organic.length >= 4,
    create: ({ organic }, random) => {
      const c = pick(organic, random)
      return {
        text: 'Kako se imenuje spojina?',
        structure: c,
        answer: c.name,
        options: withDistractors(c.name, similarFirst(c, organic, random).map((o) => o.name), random),
      }
    },
  },
  organicClass: {
    topic: 'organska',
    available: (ctx) => ctx.organic.length > 0,
    create: ({ organic }, random) => {
      const c = pick(organic, random)
      return {
        text: 'V katero skupino spojin spada?',
        structure: c,
        answer: c.class,
        options: withDistractors(c.class, shuffle(COMPOUND_CLASSES, random), random),
      }
    },
  },
  functionalGroup: {
    topic: 'organska',
    available: (ctx) => ctx.organic.some((c) => FUNCTIONAL_GROUPS[c.class]),
    create: ({ organic }, random) => {
      const c = pick(organic.filter((o) => FUNCTIONAL_GROUPS[o.class]), random)
      const answer = FUNCTIONAL_GROUPS[c.class]
      return {
        text: 'Katero funkcionalno skupino vsebuje spojina?',
        structure: c,
        answer,
        options: withDistractors(answer, shuffle(Object.values(FUNCTIONAL_GROUPS), random), random),
      }
    },
  },
  trivialName: {
    topic: 'organska',
    available: (ctx) => ctx.organic.some((c) => c.trivialName),
    create: ({ organic }, random) => {
      const c = pick(organic.filter((o) => o.trivialName), random)
      return {
        text: `Katero je sistematično ime za ${c.trivialName}?`,
        answer: c.name,
        options: withDistractors(c.name, similarFirst(c, organic, random).map((o) => o.name), random),
      }
    },
  },
}

export function availableTypes(topic, ctx) {
  return Object.keys(QUESTION_TYPES).filter(
    (type) => (topic === 'vse' || QUESTION_TYPES[type].topic === topic) && QUESTION_TYPES[type].available(ctx),
  )
}

export function createQuestion(topic, ctx, random = Math.random, type = pick(availableTypes(topic, ctx), random)) {
  return { type, ...QUESTION_TYPES[type].create(ctx, random) }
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
