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
import Skeleton from '../components/ui/Skeleton'
import Tabs, { type TabItem } from '../components/ui/Tabs'
import { useSundayMode } from '../hooks/useSundayMode'
import { formatScore, initials, rankChangeLabel, weekRangeLabel } from '../lib/ranking'
import { toIsoOffset } from '../lib/datetime'
import { startOfWeek } from '../lib/schedule'
import { useLang } from '../hooks/useLang'
import { t, type Message } from '../lib/i18n'
import type { RankingEntry, SubmissionSummary, UserMe } from '../api/types'

type ViewValue = 'feedback' | 'ranking'

const tabs: TabItem<ViewValue>[] = [
  { value: 'feedback', label: '피드백 보기' },
  { value: 'ranking', label: '랭킹 보기' },
]

const PAGE_SIZE = 5

const rankChangeToneClass = {
  up: 'text-success',
  down: 'text-danger',
  brand: 'text-brand',
  muted: 'text-muted',
}

function isView(value: string | null): value is ViewValue {
  return value === 'feedback' || value === 'ranking'
}

export default function SundayPage() {
  const lang = useLang()
  const [searchParams, setSearchParams] = useSearchParams()
  const viewParam = searchParams.get('view')
  const view: ViewValue = isView(viewParam) ? viewParam : 'ranking'
  const isSunday = useSundayMode()

  const [entries, setEntries] = useState<RankingEntry[] | null>(null)
  const [user, setUser] = useState<UserMe | null | undefined>(undefined)
  const [submissions, setSubmissions] = useState<SubmissionSummary[]>([])
  const [page, setPage] = useState(0)
  const [error, setError] = useState<Message | ''>('')
  const [historyError, setHistoryError] = useState<Message | ''>('')

  const now = useMemo(() => new Date(), [])
  const weekStart = useMemo(() => startOfWeek(now), [now])
  const weekEnd = useMemo(() => new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 7), [weekStart])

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
    rankingsApi
      .list('WEEKLY')
      .then((data) => {
        if (!active) return
        setEntries(data.rankings)
        setError('')
      })
      .catch((cause) => {
        if (!active) return
        setEntries(null)
        setError(getApiErrorMessage(cause, '랭킹을 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    submissionsApi
      .history({ from: toIsoOffset(weekStart), to: toIsoOffset(weekEnd), size: 100 })
      .then((data) => {
        if (!active) return
        setSubmissions(data.content)
        setHistoryError('')
      })
      .catch((cause) => {
        if (!active) return
        setSubmissions([])
        setHistoryError(getApiErrorMessage(cause, '제출 기록을 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [weekEnd, weekStart, lang])

  const totalPages = Math.max(1, Math.ceil(submissions.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const pageItems = submissions.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  const mine = user ? entries?.find((entry) => entry.userId === user.id) : undefined
  const rest = entries?.slice(3) ?? []
  const weeklySolved = useMemo(() => {
    if (mine?.solvedCount !== undefined) return mine.solvedCount
    const solved = new Set<number>()
    for (const item of submissions) {
      if (item.verdict === 'AC') solved.add(item.problemId)
    }
    return solved.size
  }, [mine, submissions])

  return (
    <div className="pt-[8px]">
      <PageHeading title={view === 'ranking' ? t('이번 주 랭킹') : t('지난 풀이 피드백')} description={weekRangeLabel(now)} />

      {isSunday && <SundayNotice className="mt-[14px]" />}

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
            <div className="mt-[20px] flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card" role="status">
              <span aria-hidden="true">💡</span> {t(error)}
            </div>
          )}

          <div className="mt-[22px] flex flex-col gap-[16px] xl:flex-row xl:items-start">
            <div className="min-w-0 flex-1">
              <Podium entries={entries} failed={Boolean(error)} />

              <section className="mt-[18px] rounded-card bg-surface px-[18px] py-[18px] shadow-card">
                <h2 className="px-[12px] pb-[14px] text-[13px] text-subtle">{t('{rank}위부터', { rank: rest[0]?.rank ?? 4 })}</h2>
                <ul className="flex flex-col">
                  {rest.map((entry) => {
                    const isMine = entry.userId === user?.id
                    return (
                      <li key={entry.userId} className={clsx('flex items-center rounded-control px-[12px] py-[14px] text-[14px]', isMine && 'bg-brand-soft')}>
                        <span className={clsx('w-[44px] shrink-0 font-bold', isMine ? 'text-brand' : 'text-ink')}>{entry.rank}</span>
                        <span className={clsx('flex size-[32px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white', isMine ? 'bg-brand' : 'bg-line-strong')}>
                          {initials(entry.nickname)}
                        </span>
                        <strong className={clsx('ml-[12px] min-w-0 flex-1 truncate font-bold', isMine ? 'text-brand' : 'text-ink')}>
                          {entry.nickname}
                          {isMine && t(' (나)')}
                        </strong>
                        <span className={clsx('shrink-0 font-bold', isMine ? 'text-brand' : 'text-ink')}>{formatScore(entry.score)}</span>
                      </li>
                    )
                  })}
                  {entries === null && !error && <Skeleton className="mx-[12px] my-[14px] h-[32px]" />}
                  {entries !== null && !error && rest.length === 0 && <li className="px-[12px] py-[30px] text-center text-[14px] text-muted">{t('아직 4위부터의 순위가 없어요.')}</li>}
                </ul>
              </section>
            </div>

            <aside className="w-full rounded-card xl:w-[404px] xl:shrink-0 bg-surface px-[28px] py-[26px] shadow-card">
              <h2 className="text-[15px] font-bold text-ink">{t('내 순위')}</h2>
              {mine ? (
                <>
                  <strong className="mt-[16px] block text-[44px] leading-[1.1] font-extrabold text-ink">
                    {mine.rank}
                    <span className="ml-[6px] text-[20px] font-bold text-muted">{t('위')}</span>
                  </strong>

                  <dl className="mt-[26px] flex flex-col gap-[14px] border-t border-line pt-[22px] text-[14px]">
                    <div className="flex items-center justify-between">
                      <dt className="text-muted">{t('이번 주 푼 문제')}</dt>
                      <dd className="font-bold text-ink">{t('{count}문제', { count: weeklySolved })}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-muted">{t('이번 주 점수')}</dt>
                      <dd className="font-bold text-ink">{formatScore(mine.score)}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-muted">{t('지난주보다')}</dt>
                      <dd className={clsx('font-bold', rankChangeToneClass[rankChangeLabel(mine.rankChange).tone])}>{rankChangeLabel(mine.rankChange).text}</dd>
                    </div>
                  </dl>
                </>
              ) : (
                user === undefined || (entries === null && !error) ? (
                <Skeleton className="mt-[18px] h-[44px] w-[120px]" />
              ) : (
                <p className="mt-[18px] text-[14px] text-muted">{error ? t('내 순위를 불러오지 못했어요.') : user ? t('이번 주에는 아직 순위가 없어요.') : t('로그인하면 내 순위를 볼 수 있어요.')}</p>
              )
              )}
            </aside>
          </div>
        </>
      ) : (
        <>
          {historyError && (
            <div className="mt-[20px] flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card" role="status">
              <span aria-hidden="true">💡</span> {t(historyError)}
            </div>
          )}

          <div className="mt-[20px] flex flex-col gap-[12px]">
            {pageItems.map((submission) => (
              <SundayFeedbackRow key={submission.submissionId} submission={submission} />
            ))}
            {submissions.length === 0 && !historyError && (
              <div className="flex min-h-[260px] items-center justify-center rounded-card bg-surface text-[15px] text-muted shadow-card">{t('이번 주에 제출한 문제가 없어요.')}</div>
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
