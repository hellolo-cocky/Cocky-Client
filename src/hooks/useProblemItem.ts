import { useEffect, useState } from 'react'
import { getApiErrorMessage } from '../api/client'
import { problemsApi } from '../api/services'
import type { ProblemItem } from '../ProblemDetailPage'
import { toLevel } from '../lib/problem'

export function useProblemItem(problemId?: string) {
  const [problem, setProblem] = useState<ProblemItem | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const id = Number(problemId)
    if (!problemId || !Number.isInteger(id) || id <= 0) {
      setProblem(null)
      setError('존재하지 않는 문제입니다.')
      return
    }

    let active = true
    setError('')
    problemsApi
      .detail(id)
      .then((detail) => {
        if (!active) return
        setProblem({
          id: detail.problemId,
          title: detail.title,
          level: toLevel(detail.difficulty),
          rate: '—',
          language: detail.language,
          description: detail.content,
        })
      })
      .catch((cause) => {
        if (active) setError(getApiErrorMessage(cause, '문제를 불러오지 못했습니다.'))
      })
    return () => {
      active = false
    }
  }, [problemId])

  return { problem, error }
}
