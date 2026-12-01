import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { problemsApi } from '../api/services'
import ProblemDetailPage, { type ProblemItem } from '../ProblemDetailPage'
import { toLevel } from '../lib/problem'

export default function ProblemDetailRoute() {
  const { problemId } = useParams()
  const navigate = useNavigate()
  const [problem, setProblem] = useState<ProblemItem | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const id = Number(problemId)
    if (!id) return
    let active = true
    problemsApi
      .detail(id)
      .then((detail) => {
        if (!active) return
        setProblem({ id: detail.problemId, title: detail.title, level: toLevel(detail.difficulty), rate: '—', language: detail.language, description: detail.content })
      })
      .catch((cause) => {
        if (active) setError(getApiErrorMessage(cause, '문제를 불러오지 못했습니다.'))
      })
    return () => {
      active = false
    }
  }, [problemId])

  if (error) return <p role="alert">{error}</p>
  if (!problem) return <p>문제를 불러오는 중입니다.</p>

  return <ProblemDetailPage problem={problem} onBack={() => navigate('/')} onStartSolve={() => navigate(`/problems/${problem.id}/solve`)} />
}
