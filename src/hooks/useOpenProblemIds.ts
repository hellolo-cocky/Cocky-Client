import { useEffect, useState } from 'react'
import { problemsApi } from '../api/services'
import { isNoOpenRound } from '../lib/round'

/** 지금 제출할 수 있는 이번 회차 문제 번호. 아직 모르거나 확인하지 못했으면 undefined */
export function useOpenProblemIds() {
  const [ids, setIds] = useState<ReadonlySet<number>>()

  useEffect(() => {
    let active = true
    problemsApi
      .currentRound()
      .then((round) => {
        if (active) setIds(new Set(round.problems.map((problem) => problem.problemId)))
      })
      .catch((cause) => {
        if (active && isNoOpenRound(cause)) setIds(new Set())
      })
    return () => {
      active = false
    }
  }, [])

  return ids
}
