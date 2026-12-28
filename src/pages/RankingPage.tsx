import clsx from 'clsx'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { learningApi, rankingsApi } from '../api/services'
import Podium from '../components/ranking/Podium'
import PageHeading from '../components/ui/PageHeading'
import Skeleton from '../components/ui/Skeleton'
import Tabs, { type TabItem } from '../components/ui/Tabs'
import { isSundayInKorea } from '../lib/schedule'
import { daysUntil, initials, monthlyRevealAt, monthlyRevealLabel, formatScore, rankChangeLabel, todayLabel, weekRangeLabel } from '../lib/ranking'
import { t, type Message } from '../lib/i18n'
import type { PeriodType, RankingEntry, UserMe } from '../api/types'

const tabs: TabItem<PeriodType>[] = [
  { value: 'TWO_DAY', label: '회차' },
  { value: 'WEEKLY', label: '주간' },
  { value: 'MONTHLY', label: '월간' },
]

const rankChangeToneClass = {
  up: 'text-success',
  down: 'text-danger',
  brand: 'text-brand',
  muted: 'text-muted',
}

function isPeriod(value: string | null): value is PeriodType {
  return value === 'TWO_DAY' || value === 'WEEKLY' || value === 'MONTHLY'
}

export default function RankingPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const periodParam = searchParams.get('period')
  const period: PeriodType = isPeriod(periodParam) ? periodParam : 'WEEKLY'

  const [entries, setEntries] = useState<RankingEntry[] | null>(null)
  const [user, setUser] = useState<UserMe | null | undefined>(undefined)
  const [error, setError] = useState<Message | ''>('')

  const now = useMemo(() => new Date(), [])
  const revealAt = useMemo(() => monthlyRevealAt(now), [now])
  const monthlyLocked = period === 'MONTHLY' && now.getTime() < revealAt.getTime()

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
    if (monthlyLocked) return
    let active = true
    setEntries(null)
    setError('')
    rankingsApi
      .list(period)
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
  }, [period, monthlyLocked])

  const rangeLabel = period === 'WEEKLY' ? weekRangeLabel(now) : period === 'TWO_DAY' ? (isSundayInKorea() ? t('최근 마감 회차') : todayLabel(now)) : t('{month}월', { month: now.getMonth() + 1 })
  const mine = user ? entries?.find((entry) => entry.userId === user.id) : undefined
  const topScore = entries?.find((entry) => entry.rank === 1)?.score ?? null
  const rest = entries?.slice(3) ?? []

  return (
    <div className="pt-[8px]">
      <PageHeading title={t('랭킹')} description={t('같은 문제는 마지막 제출 점수만 합산해요.')} />

      <div className="mt-[14px] flex flex-col items-start gap-[10px] sm:flex-row sm:items-center">
        <Tabs items={tabs} value={period} onChange={(value) => setSearchParams(value === 'WEEKLY' ? {} : { period: value }, { replace: true })} />
        <span className="text-[14px] font-semibold whitespace-nowrap text-muted sm:ml-auto">{rangeLabel}</span>
      </div>

      {monthlyLocked ? (
        <section className="mt-[22px] flex min-h-[330px] flex-col items-center justify-center rounded-card bg-surface px-[20px] py-[64px] sm:px-[40px] text-center shadow-card">
          <span className="flex size-[56px] items-center justify-center rounded-full bg-[#f1ecfd] text-[22px]" aria-hidden="true">
            🔒
          </span>
          <h2 className="mt-[22px] text-[20px] font-bold text-ink">{t('월간 랭킹은 4번째 주 일요일에 공개돼요')}</h2>
          <p className="mt-[12px] text-[14px] text-muted">{t('한 달 동안의 점수를 모아 마지막 주 일요일 0시에 한 번에 보여줘요.')}</p>

          <p className="mt-[26px] inline-flex items-center gap-[12px] whitespace-nowrap rounded-control bg-[#6d33c4] px-[22px] py-[16px] text-white">
            <span className="text-[14px] font-semibold">{t('공개까지')}</span>
            <strong className="text-[22px] font-extrabold">D-{daysUntil(revealAt, now)}</strong>
            <span className="text-[14px] font-semibold">{monthlyRevealLabel(revealAt)}</span>
          </p>

          <button
            type="button"
            onClick={() => setSearchParams({}, { replace: true })}
            className="mt-[26px] h-[44px] rounded-control border border-line bg-surface px-[22px] text-[14px] font-bold text-ink"
          >
            {t('주간 랭킹 보기')}
          </button>
        </section>
      ) : (
        <>
          {error && (
            <div className="mt-[20px] flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card" role="status">
              <span aria-hidden="true">💡</span> {t(error)}
            </div>
          )}

          <div className="mt-[22px] flex flex-col gap-[16px] xl:flex-row xl:items-start">
            <div className="min-w-0 flex-1">
              <Podium entries={entries} failed={Boolean(error)} />

              <section className="mt-[18px] rounded-card bg-surface px-[8px] py-[18px] sm:px-[18px] shadow-card">
                <table className="w-full table-fixed border-collapse">
                  <thead>
                    <tr className="text-left text-[12px] whitespace-nowrap text-subtle sm:text-[13px]">
                      <th className="w-[36px] px-[4px] sm:w-[70px] sm:px-[12px] pb-[14px] font-medium">{t('순위')}</th>
                      <th className="px-[4px] sm:px-[12px] pb-[14px] font-medium">{t('이름')}</th>
                      <th className="w-[60px] px-[4px] sm:w-[110px] sm:px-[12px] pb-[14px] font-medium">{t('해결 문제')}</th>
                      <th className="w-[46px] px-[4px] sm:w-[90px] sm:px-[12px] pb-[14px] font-medium">{t('변동')}</th>
                      <th className="w-[84px] px-[4px] sm:w-[100px] sm:px-[12px] pb-[14px] text-right font-medium">{t('점수')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rest.map((entry) => {
                      const isMine = entry.userId === user?.id
                      return (
                        <tr key={entry.userId} className={clsx('text-[14px]', isMine && 'bg-brand-soft')}>
                          <td className={clsx('rounded-l-control px-[4px] py-[14px] sm:px-[12px] font-bold', isMine ? 'text-brand' : 'text-ink')}>{entry.rank}</td>
                          <td className="px-[4px] py-[14px] sm:px-[12px]">
                            <span className="flex items-center gap-[12px]">
                              <span className={clsx('hidden size-[32px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white sm:flex', isMine ? 'bg-brand' : 'bg-line-strong')}>
                                {initials(entry.nickname)}
                              </span>
                              <strong className={clsx('min-w-0 font-bold wrap-anywhere', isMine ? 'text-brand' : 'text-ink')}>
                                {entry.nickname}
                                {isMine && t(' (나)')}
                              </strong>
                            </span>
                          </td>
                          <td className="px-[4px] py-[14px] whitespace-nowrap text-muted sm:px-[12px]">{entry.solvedCount === undefined ? '—' : t('{count}문제', { count: entry.solvedCount })}</td>
                          <td className={clsx('px-[4px] py-[14px] font-bold whitespace-nowrap sm:px-[12px]', rankChangeToneClass[rankChangeLabel(entry.rankChange).tone])}>
                            {rankChangeLabel(entry.rankChange).text}
                          </td>
                          <td className={clsx('rounded-r-control px-[4px] py-[14px] text-right font-bold whitespace-nowrap sm:px-[12px]', isMine ? 'text-brand' : 'text-ink')}>{formatScore(entry.score)}</td>
                        </tr>
                      )
                    })}
                    {entries === null && !error && (
                      <tr>
                        <td colSpan={5} className="px-[12px] py-[14px]">
                          <Skeleton className="h-[32px]" />
                        </td>
                      </tr>
                    )}
                    {entries !== null && !error && rest.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-[12px] py-[30px] text-center text-[14px] text-muted">
                          {entries.some((entry) => entry.rank <= 3) ? t('아직 4위부터의 순위가 없어요.') : t('아직 순위가 없어요.')}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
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
                      <dt className="text-muted">{t('해결 문제')}</dt>
                      <dd className="font-bold text-ink">{mine.solvedCount === undefined ? '—' : t('{count}문제', { count: mine.solvedCount })}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-muted">{t('지난 기간보다')}</dt>
                      <dd className={clsx('font-bold', rankChangeToneClass[rankChangeLabel(mine.rankChange).tone])}>{rankChangeLabel(mine.rankChange).text}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-muted">{t('점수')}</dt>
                      <dd className="font-bold text-ink">{formatScore(mine.score)}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-muted">{t('1위와 차이')}</dt>
                      <dd className="font-bold text-ink">{topScore === null ? '—' : formatScore(Math.max(0, topScore - mine.score))}</dd>
                    </div>
                  </dl>
                </>
              ) : (
                user === undefined || (entries === null && !error) ? (
                <Skeleton className="mt-[18px] h-[44px] w-[120px]" />
              ) : (
                <p className="mt-[18px] text-[14px] text-muted">{error ? t('내 순위를 불러오지 못했어요.') : user ? t('이번 기간에는 아직 순위가 없어요.') : t('로그인하면 내 순위를 볼 수 있어요.')}</p>
              )
              )}
            </aside>
          </div>
        </>
      )}
    </div>
  )
}
