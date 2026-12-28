import type { Message } from './i18n'

export const AI_SCORE_MAX = 30
export const AI_CRITERION_MAX = 10
/** 이 점수부터는 잘 푼 것으로 보고 더 어려운 문제를 권한다. */
export const AI_SCORE_GOOD = 24

// 서버가 `항목명: 이유` 줄로 보내는 이름. "풀이 독창성"은 바뀔 수 있음 (Cocky-Server#85)
export const CRITERIA = {
  timeComplexity: '시간복잡도 효율',
  readability: '코드 가독성',
  originality: '풀이 독창성',
} as const

export type CriterionKey = keyof typeof CRITERIA

// 화면에 보이는 이름. 파싱 기준인 CRITERIA와 분리해서 관리
export const CRITERIA_LABEL: Record<CriterionKey, Message> = {
  timeComplexity: CRITERIA.timeComplexity,
  readability: CRITERIA.readability,
  originality: '풀이 접근',
}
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
  let last: CriterionKey | null = null
  for (const line of text.split('\n')) {
    const key = (Object.keys(CRITERIA) as CriterionKey[]).find((k) => line.trim().startsWith(`${CRITERIA[k]}:`))
    if (key && !reasons[key]) {
      reasons[key] = line.trim().slice(CRITERIA[key].length + 1).trim()
      last = key
    } else if (last) reasons[last] += `\n${line}` // 항목 이유는 요약 뒤에만 오므로 이어지는 줄은 직전 항목 것
    else rest.push(line)
  }
  for (const k of Object.keys(reasons) as CriterionKey[]) reasons[k] = reasons[k]!.trim()

  return {
    summary: rest.join('\n').trim(),
    suggestedCode: fence ? fence[1].replace(/\s+$/, '') : null,
    reasons,
  }
}
