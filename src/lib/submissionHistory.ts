import { submissionsApi } from '../api/services'
import type { SubmissionSummary } from '../api/types'

const PAGE_SIZE = 100
const MAX_PAGES = 5

export type HistoryQuery = { problemId?: number; from?: string; to?: string }

/** 전체 기간 집계가 필요한 화면에서만 써요. 목록은 서버가 최신순으로 내려줘요. */
export async function loadSubmissionHistory(query: HistoryQuery = {}, maxPages = MAX_PAGES) {
  const first = await submissionsApi.history({ ...query, page: 0, size: PAGE_SIZE })
  const pages = Math.min(first.totalPages, maxPages)
  if (pages <= 1) return first.content

  const rest = await Promise.allSettled(Array.from({ length: pages - 1 }, (_, index) => submissionsApi.history({ ...query, page: index + 1, size: PAGE_SIZE })))
  return rest.reduce<SubmissionSummary[]>((all, item) => (item.status === 'fulfilled' ? all.concat(item.value.content) : all), first.content)
}
