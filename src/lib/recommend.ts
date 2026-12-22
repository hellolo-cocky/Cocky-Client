import type { ProblemSummary } from '../api/types'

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
