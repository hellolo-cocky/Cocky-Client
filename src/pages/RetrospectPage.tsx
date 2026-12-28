import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { learningApi, submissionsApi } from '../api/services'
import WrongNoteRow, { type WrongNote } from '../components/retrospect/WrongNoteRow'
import PageHeading from '../components/ui/PageHeading'
import Pagination from '../components/ui/Pagination'
import Skeleton from '../components/ui/Skeleton'
import Tabs, { type TabItem } from '../components/ui/Tabs'
import { useOpenProblemIds } from '../hooks/useOpenProblemIds'
import { toLevel } from '../lib/problem'
import { toIsoOffset } from '../lib/datetime'
import { WEEKLY_GOAL, startOfWeek } from '../lib/schedule'
import { useLang } from '../hooks/useLang'
import { t, type Message } from '../lib/i18n'
import type { PeriodFeedback, SubmissionSummary } from '../api/types'

type TabValue = 'all' | 'wrong' | 'goal' | 'retrospect'

const tabs: TabItem<TabValue>[] = [
  { value: 'all', label: '전체' },
  { value: 'wrong', label: '오답' },
  { value: 'goal', label: '목표' },
  { value: 'retrospect', label: '회고|탭' },
]

const WRONG_NOTE_PREVIEW = 3
const WRONG_NOTE_PAGE_SIZE = 10

const barColors = ['bg-brand', 'bg-[#6d33c4]', 'bg-success', 'bg-gold']

function isTab(value: string | null): value is TabValue {
  return tabs.some((tab) => tab.value === value)
}

export default function RetrospectPage() {
  const lang = useLang()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const tab: TabValue = isTab(tabParam) ? tabParam : 'all'

  const [submissions, setSubmissions] = useState<SubmissionSummary[] | null>(null)
  const [feedback, setFeedback] = useState<PeriodFeedback | null>(null)
  const [wrongNotes, setWrongNotes] = useState<WrongNote[] | null>(null)
  const [wrongTotalPages, setWrongTotalPages] = useState(0)
  const [wrongTotal, setWrongTotal] = useState(0)
  const [wrongPage, setWrongPage] = useState(0)
  const [wrongError, setWrongError] = useState<Message | ''>('')
  const [feedbackFailed, setFeedbackFailed] = useState(false)
  const [error, setError] = useState<Message | ''>('')
  const openProblemIds = useOpenProblemIds()

  const now = useMemo(() => new Date(), [])
  const weekStart = useMemo(() => startOfWeek(now), [now])
  const weekEnd = useMemo(() => new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 7), [weekStart])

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
      .catch(() => {
        if (active) setFeedbackFailed(true)
      })

    return () => {
      active = false
    }
  }, [weekEnd, weekStart, lang])

  const weeklySolved = useMemo(() => {
    const solved = new Set<number>()
    for (const item of submissions ?? []) {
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
    setWrongNotes(null)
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
  }, [tab, wrongPage, lang])

  const goalKnown = submissions !== null
  const goalRatio = Math.min(100, Math.round((weeklySolved / WEEKLY_GOAL) * 100))
  const showGoal = tab === 'all' || tab === 'goal'
  const showWrong = tab === 'all' || tab === 'wrong'

  return (
    <div className="pt-[8px]">
      <PageHeading title={t('회고')} description={t('틀린 문제와 이번 주 목표를 한곳에서 관리해요.')} />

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
        <div className="mt-[20px] flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card" role="status">
          <span aria-hidden="true">💡</span> {t(error)}
        </div>
      )}

      {showGoal && (
        <div className="mt-[20px]">
          <section className="rounded-card bg-surface px-[28px] py-[28px] shadow-card">
            <h2 className="text-[15px] font-bold text-muted">{t('이번 주 목표')}</h2>
            <div className="mt-[14px] flex items-end">
              {submissions === null && !error ? <Skeleton className="h-[44px] w-[48px]" /> : error ? <strong className="text-[40px] leading-[1.1] font-extrabold text-subtle">—</strong> : <strong className="text-[40px] leading-[1.1] font-extrabold text-ink">{weeklySolved}</strong>}
              <span className="ml-[8px] pb-[6px] text-[17px] font-bold text-muted">/ {t('{count}문제', { count: WEEKLY_GOAL })}</span>
              <span className="ml-auto pb-[6px] text-[17px] font-bold text-brand">{goalKnown ? `${goalRatio}%` : ''}</span>
            </div>
            <div className="mt-[16px] h-[8px] w-full overflow-hidden rounded-full bg-pill">
              <div className="h-full rounded-full bg-brand" style={{ width: `${goalKnown ? goalRatio : 0}%` }} />
            </div>

            <div className="mt-[26px] flex flex-col gap-[14px]">
              {difficultyRows.map((row) => (
                <div key={row.label} className="flex items-center text-[13px]">
                  <span className="w-[130px] shrink-0 text-ink">{row.label}</span>
                  <span className="h-[8px] flex-1 overflow-hidden rounded-full bg-pill">
                    <span className={`block h-full rounded-full ${row.color}`} style={{ width: `${row.ratio}%` }} />
                  </span>
                  <span className="ml-[16px] w-[60px] shrink-0 text-right font-bold text-muted">{t('{count}문제', { count: row.count })}</span>
                </div>
              ))}
              {feedback === null && !feedbackFailed && <Skeleton className="h-[14px] w-full" />}
              {feedbackFailed && <p className="text-[14px] text-muted">{t('난이도별 기록을 불러오지 못했어요.')}</p>}
              {feedback !== null && difficultyRows.length === 0 && weeklySolved === 0 && <p className="text-[14px] text-muted">{t('이번 주 기록이 아직 없어요.')}</p>}
            </div>

            {tab === 'all' && feedback?.aiSummary && (
              <div className="mt-[26px] border-t border-line pt-[22px]">
                <h3 className="text-[15px] font-bold text-ink">{t('AI 학습 요약')}</h3>
                <p className="mt-[12px] text-[14px] leading-[1.7] whitespace-pre-line text-muted">{feedback.aiSummary}</p>
              </div>
            )}

            {tab === 'all' && feedback?.studyRecommend && (
              <div className="mt-[22px]">
                <h3 className="text-[15px] font-bold text-ink">{t('추천 학습')}</h3>
                <p className="mt-[12px] text-[14px] leading-[1.7] whitespace-pre-line text-muted">{feedback.studyRecommend}</p>
              </div>
            )}
          </section>
        </div>
      )}

      {showWrong && (
        <>
          <div className="mt-[34px] flex items-center">
            <h2 className="text-[20px] font-bold text-ink">{t('오답 노트')}</h2>
            {tab === 'all' && wrongTotal > WRONG_NOTE_PREVIEW && (
              <button type="button" onClick={() => setSearchParams({ tab: 'wrong' }, { replace: true })} className="ml-auto text-[14px] font-semibold text-brand">
                {t('전체 보기 →')}
              </button>
            )}
          </div>

          {wrongError && (
            <div className="mt-[16px] flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card" role="status">
              <span aria-hidden="true">💡</span> {t(wrongError)}
            </div>
          )}

          <div className="mt-[16px] flex flex-col gap-[12px]">
            {wrongNotes === null && !wrongError && <Skeleton className="h-[92px] rounded-card" />}
            {wrongNotes?.map((note) => (
              <WrongNoteRow key={note.submissionId} note={note} closed={openProblemIds?.has(note.problemId) === false} />
            ))}
            {wrongNotes?.length === 0 && !wrongError && (
              <div className="flex min-h-[200px] items-center justify-center rounded-card bg-surface text-[15px] text-muted shadow-card">{t('틀린 문제가 아직 없어요.')}</div>
            )}
          </div>

          {tab === 'wrong' && wrongTotalPages > 1 && (
            <div className="mt-[24px] flex justify-center">
              <Pagination page={wrongPage} totalPages={wrongTotalPages} onChange={setWrongPage} />
            </div>
          )}
        </>
      )}

      {tab === 'retrospect' && (
        <div className="mt-[20px]">
          <section className="rounded-card bg-surface px-[28px] py-[28px] shadow-card">
            <h2 className="text-[15px] font-bold text-muted">{t('이번 주 회고')}</h2>
            {feedback?.aiSummary ? (
              <>
                <div className="mt-[16px]">
                  <h3 className="text-[15px] font-bold text-ink">{t('AI 학습 요약')}</h3>
                  <p className="mt-[12px] text-[14px] leading-[1.7] whitespace-pre-line text-muted">{feedback.aiSummary}</p>
                </div>
                {feedback.studyRecommend && (
                  <div className="mt-[22px] border-t border-line pt-[22px]">
                    <h3 className="text-[15px] font-bold text-ink">{t('추천 학습')}</h3>
                    <p className="mt-[12px] text-[14px] leading-[1.7] whitespace-pre-line text-muted">{feedback.studyRecommend}</p>
                  </div>
                )}
              </>
            ) : feedback === null && !feedbackFailed ? (
              <div className="mt-[18px] flex flex-col gap-[10px]">
                <Skeleton className="h-[14px] w-full" />
                <Skeleton className="h-[14px] w-full" />
                <Skeleton className="h-[14px] w-[60%]" />
              </div>
            ) : feedbackFailed ? (
              <p className="mt-[18px] text-[14px] text-muted">{t('회고를 불러오지 못했어요. 잠시 뒤에 다시 확인해 주세요.')}</p>
            ) : (
              <p className="mt-[18px] text-[14px] text-muted">{t('이번 주 회고가 아직 없어요. 문제를 풀면 AI가 학습 요약을 작성해 줘요.')}</p>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
