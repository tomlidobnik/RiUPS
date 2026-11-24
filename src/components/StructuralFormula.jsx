import { subscriptParts } from '../logic/organic.js'
import './StructuralFormula.css'

const CHAR_WIDTH = 13
const BOND_LENGTH = 26
const BRANCH_LENGTH = 26
const LINE_GAP = 4
const SUB_SHIFT = 5

const halfWidth = (label) => (label.replace(/\d/g, '').length * CHAR_WIDTH + label.replace(/\D/g, '').length * 9) / 2 + 3

const shiftOf = (part) => (part?.sub ? SUB_SHIFT : 0)

function Label({ x, y, label }) {
  const parts = subscriptParts(label)
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central">
      {parts.map((part, i) => {
        const dy = shiftOf(part) - shiftOf(parts[i - 1])
        return (
          <tspan key={i} dy={dy} fontSize={part.sub ? '0.7em' : undefined}>
            {part.text}
          </tspan>
        )
      })}
    </text>
  )
}

function Bond({ x1, y1, x2, y2, order = 1 }) {
  const vertical = x1 === x2
  return Array.from({ length: order }, (_, i) => {
    const offset = (i - (order - 1) / 2) * LINE_GAP
    return vertical ? (
      <line key={i} x1={x1 + offset} y1={y1} x2={x2 + offset} y2={y2} />
    ) : (
      <line key={i} x1={x1} y1={y1 + offset} x2={x2} y2={y2 + offset} />
    )
  })
}

function StructuralFormula({ compound }) {
  const { chain, bonds = [], branches = [] } = compound
  const xs = []
  chain.forEach((label, i) => {
    xs.push(i === 0 ? halfWidth(label) : xs[i - 1] + halfWidth(chain[i - 1]) + BOND_LENGTH + halfWidth(label))
  })
  const width = xs[xs.length - 1] + halfWidth(chain[chain.length - 1])
  const reach = BRANCH_LENGTH + 22
  const hasUp = branches.some((b) => b.up)
  const hasDown = branches.some((b) => !b.up)
  const top = hasUp ? -reach - 12 : -14
  const bottom = hasDown ? reach + 12 : 14

  return (
    <svg
      className="structural-formula"
      viewBox={`-6 ${top} ${width + 12} ${bottom - top}`}
      width={width + 12}
      height={bottom - top}
      role="img"
      aria-label="Strukturna formula"
    >
      {chain.slice(1).map((label, i) => (
        <Bond
          key={`b${i}`}
          x1={xs[i] + halfWidth(chain[i])}
          y1={0}
          x2={xs[i + 1] - halfWidth(label)}
          y2={0}
          order={bonds[i] ?? 1}
        />
      ))}
      {branches.map((branch, i) => {
        const sign = branch.up ? -1 : 1
        return (
          <g key={`s${i}`}>
            <Bond x1={xs[branch.at]} y1={sign * 12} x2={xs[branch.at]} y2={sign * (12 + BRANCH_LENGTH)} order={branch.bond ?? 1} />
            <Label x={xs[branch.at]} y={sign * reach} label={branch.label} />
          </g>
        )
      })}
      {chain.map((label, i) => (
        <Label key={`a${i}`} x={xs[i]} y={0} label={label} />
      ))}
    </svg>
  )
}

export default StructuralFormula
