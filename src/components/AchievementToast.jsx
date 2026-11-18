import { useEffect } from 'react'
import './AchievementToast.css'

const SHOW_MS = 4000

function AchievementToast({ achievement, onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, SHOW_MS)
    return () => clearTimeout(timer)
  }, [achievement, onDone])

  return (
    <div className="island achievement-toast" role="status" aria-live="polite">
      <span className="achievement-toast__label">Nov dosežek</span>
      <span className="achievement-toast__name">{achievement.name}</span>
      <span className="achievement-toast__description">{achievement.description}</span>
    </div>
  )
}

export default AchievementToast
