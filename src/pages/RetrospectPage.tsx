import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { learningApi, retrospectApi, submissionsApi } from '../api/services'
import RetrospectForm from '../components/retrospect/RetrospectForm'
import WrongNoteRow, { type WrongNote } from '../components/retrospect/WrongNoteRow'
import PageHeading from '../components/ui/PageHeading'
import Pagination from '../components/ui/Pagination'
import Pill from '../components/ui/Pill'
import Tabs, { type TabItem } from '../components/ui/Tabs'
import { toLevel } from '../lib/problem'
import { toIsoOffset } from '../lib/datetime'
import { startOfWeek } from '../lib/schedule'
import type { PeriodFeedback, Retrospect, RetrospectMood, RetrospectRequest, SubmissionSummary } from '../api/types'

type TabValue = 'all' | 'wrong' | 'goal' | 'retrospect'

const tabs: TabItem<TabValue>[] = [
  { value: 'all', label: '전체' },
  { value: 'wrong', label: '오답' },
  { value: 'goal', label: '목표' },
  { value: 'retrospect', label: '회고' },
]

const moodLabel: Record<RetrospectMood, string> = {
  GOOD: '😄 뿌듯해요',
  SOSO: '🙂 무난해요',
  HARD: '😵 힘들었어요',
}

const WRONG_NOTE_PREVIEW = 3
const WRONG_NOTE_PAGE_SIZE = 10

/** 서버에 주간 목표 API가 없어서 기본 목표치로 써요. */
const WEEKLY_GOAL = 20

const barColors = ['bg-brand', 'bg-[#6d33c4]', 'bg-success', 'bg-gold']

function isTab(value: string | null): value is TabValue {
  return tabs.some((tab) => tab.value === value)
}

export default function RetrospectPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const tab: TabValue = isTab(tabParam) ? tabParam : 'all'

  const [submissions, setSubmissions] = useState<SubmissionSummary[]>([])
  const [feedback, setFeedback] = useState<PeriodFeedback | null>(null)
  const [retrospects, setRetrospects] = useState<Retrospect[]>([])
  const [wrongNotes, setWrongNotes] = useState<WrongNote[]>([])
  const [wrongTotalPages, setWrongTotalPages] = useState(0)
  const [wrongTotal, setWrongTotal] = useState(0)
  const [wrongPage, setWrongPage] = useState(0)
  const [wrongError, setWrongError] = useState('')
  const [writing, setWriting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [error, setError] = useState('')

  const now = useMemo(() => new Date(), [])
  const weekStart = useMemo(() => startOfWeek(now), [now])
  const weekEnd = useMemo(() => new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 7), [weekStart])

  const loadRetrospects = useCallback(() => {
    retrospectApi
      .recent()
      .then(setRetrospects)
      .catch(() => setRetrospects([]))
  }, [])

  useEffect(() => {
    let active = true
    submissionsApi
      .history({ from: toIsoOffset(weekStart), to: toIsoOffset(weekEnd), size: 100 })
      .then((data) => {
        if (!active) return
        setSubmissions(data.content)
        setError('')
      })
      .catch((cause) => {
        if (active) setError(getApiErrorMessage(cause, '제출 기록을 불러오지 못했어요.'))
      })

    learningApi
      .periodicFeedback('WEEKLY')
      .then((data) => {
        if (active) setFeedback(data)
      })
      .catch(() => undefined)

    loadRetrospects()
    return () => {
      active = false
    }
  }, [loadRetrospects, weekEnd, weekStart])

  const weeklySolved = useMemo(() => {
    const solved = new Set<number>()
    for (const item of submissions) {
      if (item.verdict === 'AC') solved.add(item.problemId)
    }
    return solved.size
  }, [submissions])

  const difficultyRows = useMemo(() => {
    const stats = feedback?.difficultyStats ?? {}
    const entries = Object.entries(stats)
    const max = entries.reduce((value, [, count]) => Math.max(value, count), 0)
    return entries.map(([key, count], index) => ({
      label: key === 'EASY' || key === 'NORMAL' || key === 'HARD' ? toLevel(key) : key,
      count,
      ratio: max === 0 ? 0 : (count / max) * 100,
      color: barColors[index % barColors.length],
    }))
  }, [feedback])

  useEffect(() => {
    if (tab !== 'all' && tab !== 'wrong') return
    let active = true
    const size = tab === 'all' ? WRONG_NOTE_PREVIEW : WRONG_NOTE_PAGE_SIZE
    submissionsApi
      .wrongNotes({ page: tab === 'all' ? 0 : wrongPage, size })
      .then((data) => {
        if (!active) return
        setWrongNotes(
          data.content.map((item) => ({
            submissionId: item.lastSubmissionId,
            problemId: item.problemId,
            problemTitle: item.problemTitle,
            level: toLevel(item.difficulty),
            verdict: item.lastVerdict,
            solved: item.solved,
          })),
        )
        setWrongTotalPages(data.totalPages)
        setWrongTotal(data.totalElements)
        setWrongError('')
      })
      .catch((cause) => {
        if (!active) return
        setWrongNotes([])
        setWrongTotalPages(0)
        setWrongTotal(0)
        setWrongError(getApiErrorMessage(cause, '오답 노트를 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [tab, wrongPage])

  const thisWeekRetrospect = useMemo(
    () => retrospects.find((item) => new Date(item.weekStart).getTime() >= weekStart.getTime()) ?? null,
    [retrospects, weekStart],
  )

  const lastRetrospect = useMemo(() => {
    const previous = retrospects.filter((item) => new Date(item.weekStart).getTime() < weekStart.getTime())
    return previous.sort((a, b) => b.weekStart.localeCompare(a.weekStart))[0] ?? null
  }, [retrospects, weekStart])

  const saveRetrospect = async (request: RetrospectRequest) => {
    setSaving(true)
    setFormError('')
    try {
      await retrospectApi.write(request)
      setWriting(false)
      loadRetrospects()
    } catch (cause) {
      setFormError(getApiErrorMessage(cause, '회고를 저장하지 못했어요.'))
    } finally {
      setSaving(false)
    }
  }

  const goalRatio = Math.min(100, Math.round((weeklySolved / WEEKLY_GOAL) * 100))
  const showGoal = tab === 'all' || tab === 'goal'
  const showRetrospect = tab === 'all' || tab === 'retrospect'
  const showWrong = tab === 'all' || tab === 'wrong'

  return (
    <div className="pt-[8px]">
      <PageHeading title="학습노트" description="틀린 문제, 이번 주 목표, 회고를 한곳에서 관리해요." />

      <Tabs
        className="mt-[14px]"
        items={tabs}
        value={tab}
        onChange={(value) => {
          setWrongPage(0)
          setSearchParams(value === 'all' ? {} : { tab: value }, { replace: true })
        }}
      />

      {error && (
        <p className="mt-[20px] text-[14px] text-danger" role="alert">
          {error}
        </p>
      )}

      {(showGoal || showRetrospect) && (
        <div className="mt-[20px] flex flex-col gap-[16px] xl:flex-row xl:items-start">
          {showGoal && (
            <section className="w-full rounded-card xl:w-[640px] xl:shrink-0 bg-surface px-[28px] py-[28px] shadow-card">
              <h2 className="text-[15px] font-bold text-muted">이번 주 목표</h2>
              <div className="mt-[14px] flex items-end">
                <strong className="text-[40px] leading-[1.1] font-extrabold text-ink">{weeklySolved}</strong>
                <span className="ml-[8px] pb-[6px] text-[17px] font-bold text-muted">/ {WEEKLY_GOAL}문제</span>
                <span className="ml-auto pb-[6px] text-[17px] font-bold text-brand">{goalRatio}%</span>
              </div>
              <div className="mt-[16px] h-[8px] w-full overflow-hidden rounded-full bg-pill">
                <div className="h-full rounded-full bg-brand" style={{ width: `${goalRatio}%` }} />
              </div>

              <div className="mt-[26px] flex flex-col gap-[14px]">
                {difficultyRows.map((row) => (
                  <div key={row.label} className="flex items-center text-[13px]">
                    <span className="w-[130px] shrink-0 text-ink">{row.label}</span>
                    <span className="h-[8px] flex-1 overflow-hidden rounded-full bg-pill">
                      <span className={`block h-full rounded-full ${row.color}`} style={{ width: `${row.ratio}%` }} />
                    </span>
                    <span className="ml-[16px] w-[60px] shrink-0 text-right font-bold text-muted">{row.count}문제</span>
                  </div>
                ))}
                {difficultyRows.length === 0 && <p className="text-[14px] text-muted">이번 주 기록이 아직 없어요.</p>}
              </div>
            </section>
          )}

          {showRetrospect && (
            <section className="min-w-0 flex-1 rounded-card bg-surface px-[28px] py-[28px] shadow-card">
              <div className="flex items-start">
                <h2 className="text-[15px] font-bold text-muted">지난주 회고</h2>
                {lastRetrospect && <Pill tone="success" className="ml-auto">{moodLabel[lastRetrospect.mood]}</Pill>}
              </div>

              {lastRetrospect ? (
                <>
                  <h3 className="mt-[20px] text-[15px] font-bold text-ink">잘한 점</h3>
                  <p className="mt-[10px] text-[14px] leading-[1.7] whitespace-pre-line text-muted">{lastRetrospect.wentWell}</p>
                  <h3 className="mt-[20px] text-[15px] font-bold text-ink">다음 주 계획</h3>
                  <p className="mt-[10px] text-[14px] leading-[1.7] whitespace-pre-line text-muted">{lastRetrospect.nextPlan}</p>
                </>
              ) : (
                <p className="mt-[20px] text-[14px] text-muted">지난주 회고가 아직 없어요.</p>
              )}

              {writing ? (
                <RetrospectForm busy={saving} error={formError} onCancel={() => setWriting(false)} onSubmit={saveRetrospect} />
              ) : thisWeekRetrospect ? (
                <p className="mt-[24px] text-[14px] text-muted">이번 주 회고를 이미 남겼어요.</p>
              ) : (
                <button
                  type="button"
                  onClick={() => setWriting(true)}
                  className="mt-[24px] h-[46px] rounded-control border border-line bg-surface px-[20px] text-[14px] font-bold text-ink"
                >
                  이번 주 회고 쓰기
                </button>
              )}
            </section>
          )}
        </div>
      )}

      {showWrong && (
        <>
          <div className="mt-[34px] flex items-center">
            <h2 className="text-[20px] font-bold text-ink">오답 노트</h2>
            {tab === 'all' && wrongTotal > WRONG_NOTE_PREVIEW && (
              <button type="button" onClick={() => setSearchParams({ tab: 'wrong' }, { replace: true })} className="ml-auto text-[14px] font-semibold text-brand">
                전체 보기 →
              </button>
            )}
          </div>

          {wrongError && (
            <p className="mt-[16px] text-[14px] text-danger" role="alert">
              {wrongError}
            </p>
          )}

          <div className="mt-[16px] flex flex-col gap-[12px]">
            {wrongNotes.map((note) => (
              <WrongNoteRow key={note.submissionId} note={note} />
            ))}
            {wrongNotes.length === 0 && !wrongError && (
              <div className="flex min-h-[200px] items-center justify-center rounded-card bg-surface text-[15px] text-muted shadow-card">틀린 문제가 아직 없어요.</div>
            )}
          </div>

          {tab === 'wrong' && wrongTotalPages > 1 && (
            <div className="mt-[24px] flex justify-center">
              <Pagination page={wrongPage} totalPages={wrongTotalPages} onChange={setWrongPage} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
