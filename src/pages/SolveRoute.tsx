import { useNavigate, useParams } from 'react-router-dom'
import CodeEditorPage from '../CodeEditorPage'
import { useProblemItem } from '../hooks/useProblemItem'

export default function SolveRoute() {
  const { problemId } = useParams()
  const navigate = useNavigate()
  const { problem, error } = useProblemItem(problemId)

  if (error) return <p role="alert">{error}</p>
  if (!problem) return <p>문제를 불러오는 중입니다.</p>

  return <CodeEditorPage problem={problem} onBack={() => navigate(`/problems/${problem.id}`)} />
}
