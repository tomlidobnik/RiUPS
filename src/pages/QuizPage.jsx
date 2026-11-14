import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGame } from '../context/useGame.js'
import { atoms } from '../logic/gameData.js'
import {
  createQuestion,
  loadBestScore,
  MIN_SUBSTANCES,
  QUIZ_LENGTH,
  saveBestScore,
  scoreAnswer,
} from '../logic/quiz.js'
import './QuizPage.css'

function getStorage() {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

const START_SCORE = { points: 0, streak: 0 }

function QuizPage() {
  const navigate = useNavigate()
  const { discoveredSubstances } = useGame()
  const [number, setNumber] = useState(1)
  const [question, setQuestion] = useState(() =>
    discoveredSubstances.length >= MIN_SUBSTANCES ? createQuestion(discoveredSubstances, atoms) : null,
  )
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(START_SCORE)
  const [best, setBest] = useState(() => loadBestScore(getStorage()))
  const [finished, setFinished] = useState(false)
  const [record, setRecord] = useState(false)

  const back = (
    <button type="button" className="quiz__button" onClick={() => navigate('/sandbox')}>
      Nazaj v laboratorij
    </button>
  )

  if (!question) {
    return (
      <main className="quiz">
        <section className="quiz__card">
          <h1 className="quiz__title">Kviz</h1>
          <p className="quiz__text">
            Za kviz potrebuješ vsaj {MIN_SUBSTANCES} odkrite snovi. Zdaj jih imaš {discoveredSubstances.length}.
          </p>
          {back}
        </section>
      </main>
    )
  }

  const choose = (option) => {
    if (picked) return
    setPicked(option)
    setScore((current) => scoreAnswer(current, option === question.answer))
  }

  const next = () => {
    if (number === QUIZ_LENGTH) {
      const isRecord = score.points > best
      if (isRecord) {
        saveBestScore(getStorage(), score.points)
        setBest(score.points)
      }
      setRecord(isRecord)
      setFinished(true)
      return
    }
    setNumber(number + 1)
    setQuestion(createQuestion(discoveredSubstances, atoms))
    setPicked(null)
  }

  const restart = () => {
    setNumber(1)
    setQuestion(createQuestion(discoveredSubstances, atoms))
    setPicked(null)
    setScore(START_SCORE)
    setFinished(false)
  }

  if (finished) {
    return (
      <main className="quiz">
        <section className="quiz__card">
          <h1 className="quiz__title">Rezultat</h1>
          <p className="quiz__result">{score.points} točk</p>
          <p className="quiz__text">
            {record ? 'Nov osebni rekord!' : `Tvoj rekord: ${best} točk`}
          </p>
          <div className="quiz__actions">
            <button type="button" className="quiz__button quiz__button--primary" onClick={restart}>
              Ponovi kviz
            </button>
            {back}
          </div>
        </section>
      </main>
    )
  }

  const optionClass = (option) => {
    if (!picked) return 'quiz__option'
    if (option === question.answer) return 'quiz__option quiz__option--correct'
    if (option === picked) return 'quiz__option quiz__option--wrong'
    return 'quiz__option'
  }

  return (
    <main className="quiz">
      <section className="quiz__card">
        <header className="quiz__head">
          <span>
            Vprašanje {number} / {QUIZ_LENGTH}
          </span>
          <span>
            {score.points} točk{score.streak >= 3 && ` · niz ${score.streak} 🔥`}
          </span>
        </header>

        <h1 className="quiz__question">{question.text}</h1>

        <ul className="quiz__options">
          {question.options.map((option) => (
            <li key={option}>
              <button type="button" className={optionClass(option)} onClick={() => choose(option)} disabled={picked !== null}>
                {option}
              </button>
            </li>
          ))}
        </ul>

        <div className="quiz__actions">
          {back}
          {picked && (
            <button type="button" className="quiz__button quiz__button--primary" onClick={next}>
              {number === QUIZ_LENGTH ? 'Rezultat' : 'Naprej'}
            </button>
          )}
        </div>
      </section>
    </main>
  )
}

export default QuizPage
