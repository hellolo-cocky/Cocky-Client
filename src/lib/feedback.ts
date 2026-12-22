export const AI_SCORE_MAX = 30
export const AI_CRITERION_MAX = 10

// 서버가 `항목명: 이유` 줄로 보내는 이름. "풀이 독창성"은 바뀔 수 있음 (Cocky-Server#85)
export const CRITERIA = {
  timeComplexity: '시간복잡도 효율',
  readability: '코드 가독성',
  originality: '풀이 독창성',
} as const

export type CriterionKey = keyof typeof CRITERIA
export type FeedbackComment = {
  summary: string
  suggestedCode: string | null
  reasons: Partial<Record<CriterionKey, string>>
}

export function splitFeedbackComment(comment: string | null | undefined): FeedbackComment {
  if (!comment) return { summary: '', suggestedCode: null, reasons: {} }
  const fence = comment.match(/```[a-zA-Z]*\n([\s\S]*?)```/)
  const text = fence ? comment.replace(fence[0], '') : comment

  const reasons: FeedbackComment['reasons'] = {}
  const rest: string[] = []
  for (const line of text.split('\n')) {
    const key = (Object.keys(CRITERIA) as CriterionKey[]).find((k) => line.trim().startsWith(`${CRITERIA[k]}:`))
    if (key && !reasons[key]) reasons[key] = line.trim().slice(CRITERIA[key].length + 1).trim()
    else rest.push(line)
  }

  return {
    summary: rest.join('\n').trim(),
    suggestedCode: fence ? fence[1].replace(/\s+$/, '') : null,
    reasons,
  }
}
