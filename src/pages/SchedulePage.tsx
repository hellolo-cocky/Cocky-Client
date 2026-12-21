import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { learningApi, problemsApi } from '../api/services'
import DayCard from '../components/schedule/DayCard'
import TopicCard from '../components/schedule/TopicCard'
import LevelPill from '../components/ui/LevelPill'
import PageHeading from '../components/ui/PageHeading'
import Tabs, { type TabItem } from '../components/ui/Tabs'
import { toLevel, type ProblemLevel } from '../lib/problem'
import { buildWeek, formatRange, formatRoundMoment, startOfWeek, weekOfMonthLabel } from '../lib/schedule'
import type { CurrentRound, ProblemSummary, Topic } from '../api/types'

type TabValue = 'week' | 'topics'

const tabs: TabItem<TabValue>[] = [
  { value: 'week', label: '이번 주' },
  { value: 'topics', label: '8주 주제' },
]

const levels: ProblemLevel[] = ['Bronze', 'Normal', 'Gold']
const CYCLE_WEEKS = 8

export default function SchedulePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab: TabValue = searchParams.get('tab') === 'topics' ? 'topics' : 'week'

  const [round, setRound] = useState<CurrentRound | null>(null)
  const [problems, setProblems] = useState<ProblemSummary[] | null>(null)
  const [topic, setTopic] = useState<Topic | null>(null)
  const [nextTopic, setNextTopic] = useState<Topic | null>(null)
  const [loadError, setLoadError] = useState('')

  const now = useMemo(() => new Date(), [])
  const week = useMemo(() => buildWeek(now), [now])
  const monday = useMemo(() => startOfWeek(now), [now])

  useEffect(() => {
    let active = true
    learningApi
      .currentRound()
      .then((data) => {
        if (active) setRound(data)
      })
      .catch((cause) => {
        if (active) setLoadError(getApiErrorMessage(cause, '일정을 불러오지 못했어요.'))
      })

    problemsApi
      .currentRound()
      .then((data) => {
        if (active) setProblems(data.problems)
      })
      .catch((cause) => {
        if (active) setLoadError(getApiErrorMessage(cause, '회차 문제를 불러오지 못했어요.'))
      })

    learningApi
      .currentTopic()
      .then((data) => {
        if (active) setTopic(data)
      })
      .catch(() => undefined)

    learningApi
      .nextTopic()
      .then((data) => {
        if (active) setNextTopic(data)
      })
      .catch(() => undefined)

    return () => {
      active = false
    }
  }, [])

  const counts = useMemo(() => {
    const result: Record<ProblemLevel, number> = { Bronze: 0, Normal: 0, Gold: 0 }
    for (const problem of problems ?? []) result[toLevel(problem.difficulty)] += 1
    return result
  }, [problems])

  const generationFailed = round !== null && !round.isSunday && problems !== null && problems.length === 0

  const topicCards = useMemo(() => {
    const currentOrder = topic?.topicOrder ?? 1
    return Array.from({ length: CYCLE_WEEKS }, (_, index) => {
      const order = index + 1
      const offset = (((order - currentOrder) % CYCLE_WEEKS) + CYCLE_WEEKS) % CYCLE_WEEKS
      const start = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + offset * 7)
      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6)
      const nextOrder = (currentOrder % CYCLE_WEEKS) + 1
      const label = order === currentOrder ? (topic?.topic ?? null) : order === nextOrder ? (nextTopic?.topic ?? null) : null
      return { order, topic: label, range: formatRange(start, end), current: order === currentOrder }
    })
  }, [monday, nextTopic, topic])

  return (
    <div className="pt-[8px]">
      <PageHeading
        title={tab === 'week' ? '이번 주 출제 일정' : '8주 주제 순환'}
        description={
          tab === 'week'
            ? '월~토 매일 0시에 문제가 공개되고 당일 23시 59분에 마감돼요. 일요일은 쉬는 날이에요.'
            : `문제 주제는 ${CYCLE_WEEKS}주마다 한 바퀴 돌아요.${topic ? ` 이번 주는 ${topic.topicOrder}주차, ${topic.topic}이에요.` : ''}`
        }
      />

      <div className="mt-[14px] flex items-center">
        <Tabs items={tabs} value={tab} onChange={(value) => setSearchParams(value === 'week' ? {} : { tab: value }, { replace: true })} />
        {tab === 'week' && topic && (
          <span className="ml-auto rounded-full bg-brand-soft px-[16px] py-[8px] text-[13px] font-bold text-brand">
            {weekOfMonthLabel(now)} · {topic.topic}
          </span>
        )}
      </div>

      {loadError && (
        <div className="mt-[20px] flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card" role="status">
          <span aria-hidden="true">💡</span> {loadError}
        </div>
      )}

      {tab === 'week' ? (
        <>
          {generationFailed && (
            <div className="mt-[20px] flex items-start gap-[14px] rounded-card bg-danger-soft px-[24px] py-[18px]" role="alert">
              <span className="mt-[1px] flex size-[22px] shrink-0 items-center justify-center rounded-full bg-danger text-[13px] font-bold text-white" aria-hidden="true">
                !
              </span>
              <span>
                <strong className="block text-[14px] font-bold text-danger">{round ? `${round.roundId}회차 ` : ''}문제를 만들지 못했어요</strong>
                <span className="mt-[4px] block text-[13px] text-muted">관리자에게 자동으로 알렸어요. 문제가 준비되면 알림으로 알려 드릴게요.</span>
              </span>
            </div>
          )}

          <div className="mt-[20px] grid grid-cols-2 gap-[12px] sm:grid-cols-4 xl:grid-cols-7">
            {week.map((day) => (
              <DayCard key={day.name} day={day} failed={generationFailed} />
            ))}
          </div>

          {generationFailed ? (
            <section className="mt-[20px] flex min-h-[220px] flex-col items-center justify-center rounded-card bg-surface py-[56px] text-center shadow-card">
              <span className="flex size-[52px] items-center justify-center rounded-full bg-pill text-[20px] text-muted" aria-hidden="true">
                ◷
              </span>
              <strong className="mt-[20px] text-[18px] font-bold text-ink">문제를 다시 준비하고 있어요</strong>
              <p className="mt-[10px] text-[14px] text-muted">보통 30분 안에 다시 열려요. 마감 시간도 그만큼 늘어나요.</p>
            </section>
          ) : (
            <section className="mt-[20px] flex flex-col gap-[24px] rounded-card bg-surface px-[20px] py-[24px] shadow-card sm:px-[30px] sm:py-[30px] lg:flex-row lg:items-center lg:gap-0">
              <div>
                <span className="text-[14px] text-muted">지금 열린 회차</span>
                <h2 className="mt-[8px] text-[20px] font-bold text-ink sm:text-[24px]">
                  {round ? `${round.roundId}회차` : '회차 정보 없음'} · 문제 {problems?.length ?? 0}개
                </h2>
                <p className="mt-[10px] text-[14px] text-muted">
                  {round ? `${formatRoundMoment(round.openAt)} 공개 → ${formatRoundMoment(round.closeAt)} 마감` : '열린 회차가 없어요.'}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/problems')}
                  disabled={!round}
                  className="mt-[22px] h-[46px] rounded-control bg-brand px-[22px] text-[15px] font-bold text-white disabled:opacity-50"
                >
                  이번 회차 문제 풀기
                </button>
              </div>

              <div className="flex flex-wrap gap-[28px] lg:ml-auto lg:flex-nowrap lg:gap-[56px] lg:pr-[20px]">
                {levels.map((level) => (
                  <div key={level} className="text-center">
                    <LevelPill level={level} />
                    <p className="mt-[14px]">
                      <strong className="text-[28px] font-extrabold text-ink">{counts[level]}</strong>
                      <span className="ml-[6px] text-[14px] text-muted">문제</span>
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <div className="mt-[22px] grid grid-cols-1 gap-[16px] sm:grid-cols-2 xl:grid-cols-4">
          {topicCards.map((card) => (
            <TopicCard key={card.order} order={card.order} topic={card.topic} range={card.range} current={card.current} />
          ))}
        </div>
      )}
    </div>
  )
}
