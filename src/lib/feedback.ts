export const AI_SCORE_MAX = 30
export const AI_CRITERION_MAX = 10

export type FeedbackComment = { summary: string; suggestedCode: string | null }

export function splitFeedbackComment(comment: string | null | undefined): FeedbackComment {
  if (!comment) return { summary: '', suggestedCode: null }
  const fence = comment.match(/```[a-zA-Z]*\n([\s\S]*?)```/)
  if (!fence) return { summary: comment.trim(), suggestedCode: null }
  return {
    summary: comment.replace(fence[0], '').trim(),
    suggestedCode: fence[1].replace(/\s+$/, ''),
  }
}
