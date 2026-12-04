import { submissionsApi } from '../api/services'
import type { SubmissionSummary } from '../api/types'

const PAGE_SIZE = 100
const MAX_PAGES = 5

function dedupe(items: SubmissionSummary[]) {
  const unique = new Map<number, SubmissionSummary>()
  for (const item of items) unique.set(item.submissionId, item)
  return [...unique.values()]
}

/** 제출 내역 정렬 순서를 보장받지 못해서, 기록이 빠지지 않도록 여러 페이지를 모아요. */
export async function loadSubmissionHistory(maxPages = MAX_PAGES) {
  const first = await submissionsApi.history(0, PAGE_SIZE)
  const pages = Math.min(first.totalPages, maxPages)
  if (pages <= 1) return dedupe(first.content)

  const rest = await Promise.allSettled(Array.from({ length: pages - 1 }, (_, index) => submissionsApi.history(index + 1, PAGE_SIZE)))
  return dedupe(rest.reduce<SubmissionSummary[]>((all, item) => (item.status === 'fulfilled' ? all.concat(item.value.content) : all), first.content))
}
