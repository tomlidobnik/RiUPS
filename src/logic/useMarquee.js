import { useEffect, useRef, useState } from 'react'
import { normalizeRect } from './selection.js'

const CLICK_DISTANCE = 4

const pointIn = (canvas, event) => {
  const rect = canvas.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

export function useMarquee(canvasRef, { onSelect, onEmptyClick }) {
  const [marquee, setMarquee] = useState(null)
  const startRef = useRef(null)
  const active = marquee !== null

  const startMarquee = (event) => {
    if (event.button !== 0 || event.target !== event.currentTarget) return
    const from = pointIn(canvasRef.current, event)
    startRef.current = { from, additive: event.shiftKey || event.ctrlKey || event.metaKey }
    setMarquee({ from, to: from })
  }

  useEffect(() => {
    if (!active) return

    const handleMove = (event) => {
      const to = pointIn(canvasRef.current, event)
      setMarquee((current) => current && { ...current, to })
    }

    const handleUp = (event) => {
      const start = startRef.current
      startRef.current = null
      setMarquee(null)
      if (!start) return
      const to = pointIn(canvasRef.current, event)
      if (Math.hypot(to.x - start.from.x, to.y - start.from.y) >= CLICK_DISTANCE) {
        onSelect(normalizeRect(start.from, to), start.additive)
      } else if (!start.additive) {
        onEmptyClick()
      }
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }
  }, [active, canvasRef, onSelect, onEmptyClick])

  return { marquee: marquee && normalizeRect(marquee.from, marquee.to), startMarquee }
}
