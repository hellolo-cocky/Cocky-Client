import type { ProblemSummary, SubmissionSummary } from '../api/types'
import { AI_SCORE_GOOD, CRITERIA, CRITERIA_LABEL, type CriterionKey } from './feedback'
import { difficultyOrder } from './judge'
import { languageLabel } from './language'
import { t } from './i18n'

// 아직 안 푼 문제에서 언어와 난이도가 최대한 다르게 count개를 고른다. 언어가 난이도보다 우선.
export function pickRecommended(problems: ProblemSummary[], solvedIds: Set<number>, count = 4) {
  const pool = problems.filter((problem) => !solvedIds.has(problem.problemId))
  const languages = new Set<string>()
  const difficulties = new Set<string>()
  const picked: ProblemSummary[] = []
  while (picked.length < count && pool.length) {
    let best = 0
    let bestScore = -1
    for (let i = 0; i < pool.length; i++) {
      const score = (languages.has(pool[i].language) ? 0 : 2) + (difficulties.has(pool[i].difficulty) ? 0 : 1)
      if (score > bestScore) {
        best = i
        bestScore = score
      }
    }
    const [chosen] = pool.splice(best, 1)
    languages.add(chosen.language)
    difficulties.add(chosen.difficulty)
    picked.push(chosen)
  }
  return picked
}

export type NextProblem = { problem: ProblemSummary; reason: string }

type NextProblemInput = {
  submission: Pick<SubmissionSummary, 'problemId' | 'language' | 'difficulty' | 'verdict'>
  scores: Record<CriterionKey, number>
  /** 지금 열려 있는 문제 */
  problems: ProblemSummary[]
  solvedIds: ReadonlySet<number>
}

/** 방금 받은 피드백에 맞춰 아직 못 푼 문제를 하나 고른다. 오늘 문제를 다 풀었으면 null */
export function pickNextProblem({ submission, scores, problems, solvedIds }: NextProblemInput): NextProblem | null {
  const accepted = submission.verdict === 'AC'
  const unsolved = problems.filter(({ problemId }) => !solvedIds.has(problemId) && !(accepted && problemId === submission.problemId))
  const current = unsolved.find(({ problemId }) => problemId === submission.problemId)
  const others = unsolved.filter((problem) => problem !== current)
  const sameLanguage = others.filter(({ language }) => language === submission.language)

  // 지금 문제보다 몇 단계 어려운지(음수면 쉬운지)를 원하는 순서대로 찾는다.
  const stepOf = (problem: ProblemSummary) => difficultyOrder(problem.difficulty) - difficultyOrder(submission.difficulty)
  const find = (pool: ProblemSummary[], steps: number[]) => {
    for (const step of steps) {
      const problem = pool.find((item) => stepOf(item) === step)
      if (problem) return problem
    }
  }

  if (!accepted) {
    const easier = find(sameLanguage, [-1, -2])
    if (easier) return { problem: easier, reason: t('더 쉬운 문제로 먼저 감을 잡아 볼까요?') }
    if (current) return { problem: current, reason: t('이 문제를 한 번 더 풀어 볼까요?') }
    // 이미 마감됐거나 나중에 맞힌 문제라 다시 풀 필요가 없을 때
    const problem = find(sameLanguage, [0, 1, 2])
    if (problem) return { problem, reason: t('이 문제로 이어서 연습해 볼까요?') }
  } else {
    const total = scores.timeComplexity + scores.readability + scores.originality
    // 소수 오차 때문에 화면에는 24.00점인데 기준에 못 미치는 일이 없게 한다.
    if (Number(total.toFixed(2)) >= AI_SCORE_GOOD) {
      const problem = find(sameLanguage, [1, 0, 2, -1, -2])
      if (problem) return { problem, reason: stepOf(problem) === 1 ? t('잘 풀었어요. 한 단계 올려 볼까요?') : t('잘 풀었어요. 이 문제도 풀어 볼까요?') }
    } else {
      const problem = find(sameLanguage, [0, -1, -2, 1, 2])
      const lowest = (Object.keys(CRITERIA) as CriterionKey[]).reduce((low, key) => (scores[key] < scores[low] ? key : low))
      if (problem) return { problem, reason: t('{criterion} 점수가 가장 낮았어요. 이번에는 이 부분을 신경 써서 풀어 볼까요?', { criterion: t(CRITERIA_LABEL[lowest]) }) }
    }
  }

  const problem = find(others, [0, -1, 1, -2, 2])
  if (!problem) return null
  return { problem, reason: t('오늘 풀 {language} 문제가 더 없어요. {other} 문제도 풀어 볼까요?', { language: languageLabel(submission.language), other: languageLabel(problem.language) }) }
}
