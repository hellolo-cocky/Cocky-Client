import clsx from 'clsx'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { learningApi, rankingsApi, submissionsApi } from '../api/services'
import Podium from '../components/ranking/Podium'
import SundayFeedbackRow from '../components/sunday/SundayFeedbackRow'
import SundayNotice from '../components/sunday/SundayNotice'
import PageHeading from '../components/ui/PageHeading'
import Pagination from '../components/ui/Pagination'
import Tabs, { type TabItem } from '../components/ui/Tabs'
import { useSundayMode } from '../hooks/useSundayMode'
import { initials, weekRangeLabel } from '../lib/ranking'
import { startOfWeek } from '../lib/schedule'
import type { RankingEntry, SubmissionSummary, UserMe } from '../api/types'

type ViewValue = 'feedback' | 'ranking'

const tabs: TabItem<ViewValue>[] = [
  { value: 'feedback', label: '피드백 보기' },
  { value: 'ranking', label: '랭킹 보기' },
]

const PAGE_SIZE = 5
const HISTORY_SIZE = 100
const HISTORY_MAX_PAGES = 5

function isView(value: string | null): value is ViewValue {
  return value === 'feedback' || value === 'ranking'
}

/** 제출 내역 정렬 순서를 보장받지 못해서, 이번 주 제출을 놓치지 않도록 여러 페이지를 모아요. */
async function loadHistory() {
  const first = await submissionsApi.history(0, HISTORY_SIZE)
  const pages = Math.min(first.totalPages, HISTORY_MAX_PAGES)
  if (pages <= 1) return first.content

  const rest = await Promise.allSettled(Array.from({ length: pages - 1 }, (_, index) => submissionsApi.history(index + 1, HISTORY_SIZE)))
  return rest.reduce<SubmissionSummary[]>((all, item) => (item.status === 'fulfilled' ? all.concat(item.value.content) : all), first.content)
}

export default function SundayPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const viewParam = searchParams.get('view')
  const view: ViewValue = isView(viewParam) ? viewParam : 'ranking'
  const isSunday = useSundayMode()

  const [entries, setEntries] = useState<RankingEntry[]>([])
  const [user, setUser] = useState<UserMe | null>(null)
  const [submissions, setSubmissions] = useState<SubmissionSummary[]>([])
  const [page, setPage] = useState(0)
  const [error, setError] = useState('')
  const [historyError, setHistoryError] = useState('')

  const now = useMemo(() => new Date(), [])
  const weekStart = useMemo(() => startOfWeek(now), [now])

  useEffect(() => {
    let active = true
    learningApi
      .user()
      .then((data) => {
        if (active) setUser(data)
      })
      .catch(() => {
        if (active) setUser(null)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    setError('')
    rankingsApi
      .list('WEEKLY')
      .then((data) => {
        if (active) setEntries(data.rankings)
      })
      .catch((cause) => {
        if (!active) return
        setEntries([])
        setError(getApiErrorMessage(cause, '랭킹을 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    setHistoryError('')
    loadHistory()
      .then((content) => {
        if (active) setSubmissions(content)
      })
      .catch((cause) => {
        if (!active) return
        setSubmissions([])
        setHistoryError(getApiErrorMessage(cause, '제출 기록을 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [])

  const weekSubmissions = useMemo(() => {
    const unique = new Map<number, SubmissionSummary>()
    for (const item of submissions) {
      if (new Date(item.submittedAt).getTime() >= weekStart.getTime()) unique.set(item.submissionId, item)
    }
    return [...unique.values()].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
  }, [submissions, weekStart])

  const totalPages = Math.max(1, Math.ceil(weekSubmissions.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const pageItems = weekSubmissions.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  const mine = user ? entries.find((entry) => entry.userId === user.id) : undefined
  const rest = entries.filter((entry) => entry.rank > 3)
  const weeklySolved = useMemo(() => {
    const solved = new Set<number>()
    for (const item of weekSubmissions) {
      if (item.verdict === 'AC') solved.add(item.problemId)
    }
    return solved.size
  }, [weekSubmissions])

  return (
    <div className="pt-[8px]">
      <PageHeading title={view === 'ranking' ? '이번 주 랭킹' : '지난 풀이 피드백'} description={weekRangeLabel(now)} />

      {isSunday && <SundayNotice className="mt-[22px]" />}

      <Tabs
        className="mt-[22px]"
        items={tabs}
        value={view}
        onChange={(value) => {
          setPage(0)
          setSearchParams(value === 'ranking' ? {} : { view: value }, { replace: true })
        }}
      />

      {view === 'ranking' ? (
        <>
          {error && (
            <p className="mt-[20px] text-[14px] text-danger" role="alert">
              {error}
            </p>
          )}

          <div className="mt-[22px] flex items-start gap-[16px]">
            <div className="min-w-0 flex-1">
              <Podium entries={entries} />

              <section className="mt-[18px] rounded-card bg-surface px-[18px] py-[18px] shadow-card">
                <h2 className="px-[12px] pb-[14px] text-[13px] text-subtle">4위부터</h2>
                <ul className="flex flex-col">
                  {rest.map((entry) => {
                    const isMine = user !== null && entry.userId === user.id
                    return (
                      <li key={entry.userId} className={clsx('flex items-center rounded-control px-[12px] py-[14px] text-[14px]', isMine && 'bg-brand-soft')}>
                        <span className={clsx('w-[44px] shrink-0 font-bold', isMine ? 'text-brand' : 'text-ink')}>{entry.rank}</span>
                        <span className={clsx('flex size-[32px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white', isMine ? 'bg-brand' : 'bg-line-strong')}>
                          {initials(entry.nickname)}
                        </span>
                        <strong className={clsx('ml-[12px] min-w-0 flex-1 truncate font-bold', isMine ? 'text-brand' : 'text-ink')}>
                          {entry.nickname}
                          {isMine && ' (나)'}
                        </strong>
                        <span className={clsx('shrink-0 font-bold', isMine ? 'text-brand' : 'text-ink')}>{entry.score}점</span>
                      </li>
                    )
                  })}
                  {rest.length === 0 && <li className="px-[12px] py-[30px] text-center text-[14px] text-muted">아직 4위부터의 순위가 없어요.</li>}
                </ul>
              </section>
            </div>

            <aside className="w-[348px] shrink-0 rounded-card bg-surface px-[28px] py-[26px] shadow-card">
              <h2 className="text-[15px] font-bold text-ink">내 순위</h2>
              {mine ? (
                <>
                  <strong className="mt-[16px] block text-[44px] leading-[1.1] font-extrabold text-ink">
                    {mine.rank}
                    <span className="ml-[6px] text-[20px] font-bold text-muted">위</span>
                  </strong>

                  <dl className="mt-[26px] flex flex-col gap-[14px] border-t border-line pt-[22px] text-[14px]">
                    <div className="flex items-center justify-between">
                      <dt className="text-muted">이번 주 푼 문제</dt>
                      <dd className="font-bold text-ink">{weeklySolved}문제</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-muted">이번 주 점수</dt>
                      <dd className="font-bold text-ink">{mine.score.toLocaleString('ko-KR')}점</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-muted">지난주보다</dt>
                      <dd className="font-bold text-ink">—</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <p className="mt-[18px] text-[14px] text-muted">{user ? '이번 주에는 아직 순위가 없어요.' : '로그인하면 내 순위를 볼 수 있어요.'}</p>
              )}
            </aside>
          </div>
        </>
      ) : (
        <>
          {historyError && (
            <p className="mt-[20px] text-[14px] text-danger" role="alert">
              {historyError}
            </p>
          )}

          <div className="mt-[20px] flex flex-col gap-[12px]">
            {pageItems.map((submission) => (
              <SundayFeedbackRow key={submission.submissionId} submission={submission} />
            ))}
            {weekSubmissions.length === 0 && !historyError && (
              <div className="flex min-h-[260px] items-center justify-center rounded-card bg-surface text-[15px] text-muted shadow-card">이번 주에 제출한 문제가 없어요.</div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="mt-[24px] flex justify-center">
              <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
