import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { problemsApi, submissionsApi } from '../api/services'
import CriterionCard from '../components/feedback/CriterionCard'
import NextProblemCard from '../components/feedback/NextProblemCard'
import SundayNotice from '../components/sunday/SundayNotice'
import Pill from '../components/ui/Pill'
import { useOpenProblemIds } from '../hooks/useOpenProblemIds'
import { useSundayMode } from '../hooks/useSundayMode'
import { AI_SCORE_MAX, CRITERIA, CRITERIA_LABEL, splitFeedbackComment, type CriterionKey } from '../lib/feedback'
import { scoreRule } from '../lib/judge'
import { toLevel } from '../lib/problem'
import { languageLabel } from '../lib/language'
import { pickNextProblem } from '../lib/recommend'
import { verdictLabel } from '../lib/verdict'
import { useLang } from '../hooks/useLang'
import { t, type Message } from '../lib/i18n'
import { formatDateTime } from '../lib/datetime'
import type { ProblemSummary, SubmissionDetail } from '../api/types'

type AiFeedback = { timeComplexityScore: number; readabilityScore: number; originalityScore: number; comment: string }
type FeedbackState = 'loading' | 'ready' | 'failed' | 'loadError'

export default function FeedbackPage() {
  const lang = useLang()
  const { submissionId } = useParams()
  const navigate = useNavigate()
  const [submission, setSubmission] = useState<SubmissionDetail | null>(null)
  const [feedback, setFeedback] = useState<AiFeedback | null>(null)
  const [state, setState] = useState<FeedbackState>('loading')
  const isSunday = useSundayMode()
  const openProblemIds = useOpenProblemIds()
  const requestTokenRef = useRef(0)
  const [error, setError] = useState<Message | ''>('')
  const [loadErrorMessage, setLoadErrorMessage] = useState<Message | ''>('')
  const [candidates, setCandidates] = useState<{ problems: ProblemSummary[]; solvedIds: Set<number> } | null>(null)

  const id = Number(submissionId)
  const valid = Boolean(submissionId) && Number.isInteger(id) && id > 0

  useEffect(() => {
    if (!valid) {
      setError('존재하지 않는 제출이에요.')
      return
    }

    let active = true
    setError('')
    setSubmission(null)
    submissionsApi
      .detail(id)
      .then((detail) => {
        if (active) setSubmission(detail)
      })
      .catch((cause) => {
        if (active) setError(getApiErrorMessage(cause, '제출 정보를 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [id, valid, lang])

  const loadFeedback = useCallback(async () => {
    if (!valid) return
    const token = requestTokenRef.current + 1
    requestTokenRef.current = token
    setState('loading')
    try {
      const data = await submissionsApi.feedback(id)
      if (requestTokenRef.current !== token) return
      // 피드백은 제출할 때 서버가 바로 만들기 때문에, 비어 있으면 생성에 실패한 것이다.
      if (!data) {
        setState('failed')
        return
      }
      setFeedback(data)
      setState('ready')
    } catch (cause) {
      if (requestTokenRef.current !== token) return
      setLoadErrorMessage(getApiErrorMessage(cause, '잠시 후 다시 시도해 주세요.'))
      setState('loadError')
    }
  }, [id, valid])

  useEffect(() => {
    void loadFeedback()
  }, [loadFeedback, lang])

  // 추천은 없어도 되는 정보라, 불러오지 못하거나 열린 문제가 없으면 카드만 숨긴다.
  useEffect(() => {
    if (!valid) return
    let active = true
    setCandidates(null)
    Promise.all([problemsApi.currentRound(), submissionsApi.history({ size: 100 })])
      .then(([round, history]) => {
        if (!active) return
        const solvedIds = new Set(history.content.filter((item) => item.verdict === 'AC').map((item) => item.problemId))
        setCandidates({ problems: round.problems, solvedIds })
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [id, valid, lang])

  const parsed = useMemo(() => splitFeedbackComment(feedback?.comment), [feedback])

  const scoreOf: Record<CriterionKey, number | null> = {
    timeComplexity: feedback?.timeComplexityScore ?? null,
    readability: feedback?.readabilityScore ?? null,
    originality: feedback?.originalityScore ?? null,
  }

  const totalScore = useMemo(() => {
    if (!feedback) return null
    return feedback.timeComplexityScore + feedback.readabilityScore + feedback.originalityScore
  }, [feedback])

  if (error) {
    return (
      <div className="mt-[40px] flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card" role="status">
        <span aria-hidden="true">💡</span> {t(error)}
      </div>
    )
  }

  if (!submission) return <p className="pt-[40px] text-[15px] text-muted">{t('제출 정보를 불러오는 중이에요.')}</p>

  const accepted = submission.verdict === 'AC'
  const closed = openProblemIds?.has(submission.problemId) === false
  const baseScore = submission.aiScore === null ? submission.score : submission.score - submission.aiScore
  const baseMax = scoreRule[toLevel(submission.difficulty)].base
  const next =
    feedback && candidates
      ? pickNextProblem({
          submission,
          scores: { timeComplexity: feedback.timeComplexityScore, readability: feedback.readabilityScore, originality: feedback.originalityScore },
          ...candidates,
        })
      : null

  return (
    <div>
      <Link to={isSunday ? '/sunday?view=feedback' : `/submissions/${submission.submissionId}`} className="text-[14px] font-semibold text-muted">
        {isSunday ? t('‹ 지난 풀이 피드백') : t('‹ 채점 결과')}
      </Link>
      <h1 className="mt-[15px] text-[32px] leading-[39px] font-bold text-ink">
        {t('{id}번 {title} AI 피드백', { id: submission.problemId, title: submission.problemTitle })}
      </h1>
      <p className="mt-[11px] text-[14px] leading-[18px] text-muted">
        {accepted ? 'Accepted' : verdictLabel(submission.verdict)} · {languageLabel(submission.language)} · {t('{time} 제출', { time: formatDateTime(submission.submittedAt) })}
      </p>

      {isSunday && <SundayNotice className="mt-[22px]" />}

      <div className="mt-[32px] flex flex-col gap-[16px] xl:flex-row xl:items-start">
        {state === 'ready' && totalScore !== null ? (
          <section className="w-full rounded-card xl:w-[420px] xl:shrink-0 bg-surface px-[32px] py-[32px] shadow-card">
            <h2 className="text-[15px] font-bold text-muted">{t('총 AI 피드백 점수')}</h2>
            <strong className="mt-[14px] block text-[46px] leading-[1.1] font-extrabold text-ink">
              {totalScore.toFixed(2)}
              <span className="ml-[10px] text-[17px] font-bold text-subtle">/ {t('{score}점', { score: AI_SCORE_MAX })}</span>
            </strong>
            <div className="mt-[22px] h-[8px] w-full overflow-hidden rounded-full bg-pill">
              <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (totalScore / AI_SCORE_MAX) * 100)}%` }} />
            </div>

            <div className="mt-[26px] border-t border-line pt-[22px]">
              <h3 className="text-[15px] font-bold text-ink">{t('한 줄 요약')}</h3>
              <p className="mt-[12px] text-[14px] leading-[1.7] whitespace-pre-line text-muted">{parsed.summary || t('요약이 아직 없어요.')}</p>
            </div>

            {next && <NextProblemCard next={next} />}

            <button
              type="button"
              onClick={() => navigate('/problems')}
              className="mt-[26px] h-[52px] w-full rounded-control bg-ink text-[15px] font-bold text-white"
            >
              {t('다음 문제 풀기')}
            </button>
          </section>
        ) : (
          <section className="w-full rounded-card xl:w-[420px] xl:shrink-0 bg-surface px-[32px] py-[32px] shadow-card">
            <h2 className="text-[15px] font-bold text-ink">{t('채점 결과')}</h2>
            <Pill tone={accepted ? 'success' : 'danger'} className="mt-[14px]">
              {accepted ? '✓ Accepted' : verdictLabel(submission.verdict)}
            </Pill>

            <dl className="mt-[22px] flex flex-col gap-[14px] text-[14px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted">{t('기본 점수')}</dt>
                <dd className="font-bold text-ink">{baseScore.toFixed(2)} / {baseMax}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">{t('AI 점수')}</dt>
                <dd className="font-bold text-ink">{submission.aiScore === null ? '—' : submission.aiScore.toFixed(2)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">{t('제출 시각')}</dt>
                <dd className="font-bold text-ink">{formatDateTime(submission.submittedAt)}</dd>
              </div>
            </dl>
          </section>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-[12px]">
          {state === 'ready' && feedback && (
            <>
              {(Object.keys(CRITERIA) as CriterionKey[]).map((k) => (
                <CriterionCard key={k} title={t(CRITERIA_LABEL[k])} score={scoreOf[k]} description={parsed.reasons[k]} />
              ))}

              {parsed.suggestedCode && (
                <section className="rounded-card bg-[#111827] px-[28px] py-[24px]">
                  <h3 className="text-[14px] font-bold text-[#9aa6bd]">{t('이렇게 바꿔 보세요')}</h3>
                  <pre className="mt-[16px] overflow-x-auto font-mono text-[13px] leading-[1.9] text-[#e5ebf5]">{parsed.suggestedCode}</pre>
                </section>
              )}
            </>
          )}

          {state === 'loading' && (
            <section className="flex min-h-[380px] items-center justify-center rounded-card bg-surface shadow-card">
              <p className="text-[15px] text-muted">{t('AI 피드백을 불러오는 중이에요.')}</p>
            </section>
          )}

          {(state === 'failed' || state === 'loadError') && (
            <section className="flex min-h-[380px] flex-col items-center justify-center rounded-card bg-surface px-[40px] py-[60px] text-center shadow-card">
              <span className="flex size-[58px] items-center justify-center rounded-full bg-danger-soft text-[22px] font-bold text-danger" aria-hidden="true">
                !
              </span>
              <h2 className="mt-[22px] text-[19px] font-bold text-ink">{state === 'failed' ? t('AI 피드백을 만들지 못했어요') : t('AI 피드백을 불러오지 못했어요')}</h2>
              <p className="mt-[11px] text-[14px] leading-[18px] text-muted">
                {state === 'loadError'
                  ? loadErrorMessage && t(loadErrorMessage)
                  : closed
                    ? t('채점 결과는 저장됐어요. 마감된 문제라 다시 제출할 수 없어요.')
                    : t('채점 결과는 저장됐어요. 다시 제출하면 AI 피드백을 받을 수 있어요.')}
              </p>

              <div className="mt-[26px] flex gap-[12px]">
                <button
                  type="button"
                  onClick={() => navigate(`/submissions/${submission.submissionId}`)}
                  className="h-[46px] rounded-control border border-line bg-surface px-[22px] text-[15px] font-bold text-ink"
                >
                  {t('결과만 보기')}
                </button>
                {!(closed && state === 'failed') && (
                  <button
                    type="button"
                    onClick={() => (state === 'failed' ? navigate(`/problems/${submission.problemId}/solve`) : void loadFeedback())}
                    className="h-[46px] rounded-control bg-brand px-[22px] text-[15px] font-bold text-white"
                  >
                    {state === 'failed' ? t('다시 제출') : t('다시 시도')}
                  </button>
                )}
              </div>

              {state === 'failed' && <p className="mt-[20px] text-[12px] text-subtle">{t('여러 번 실패하면 관리자에게 알려 주세요.')}</p>}
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
