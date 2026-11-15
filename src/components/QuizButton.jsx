import { useNavigate } from 'react-router-dom'
import './QuizButton.css'

function QuizButton() {
  const navigate = useNavigate()
  return (
    <button type="button" className="island quiz-island" onClick={() => navigate('/kviz')}>
      Kviz
    </button>
  )
}

export default QuizButton
