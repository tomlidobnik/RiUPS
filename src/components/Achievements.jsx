import { ACHIEVEMENTS } from '../logic/achievements.js'
import './Achievements.css'

function Achievements({ unlocked = [] }) {
  return (
    <section className="achievements" aria-label="Dosežki">
      <h3 className="achievements__heading">
        Dosežki {unlocked.length} / {ACHIEVEMENTS.length}
      </h3>
      <ul className="achievements__list">
        {ACHIEVEMENTS.map((achievement) => {
          const done = unlocked.includes(achievement.id)
          return (
            <li
              key={achievement.id}
              className={`achievements__item ${done ? 'achievements__item--done' : ''}`}
              title={achievement.description}
            >
              <span className="achievements__name">{achievement.name}</span>
              <span className="achievements__description">{achievement.description}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default Achievements
