import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { submissionsApi } from '../api/services'
import Pill from '../components/ui/Pill'
import { useOpenProblemIds } from '../hooks/useOpenProblemIds'
import { languageLabel } from '../lib/language'
import Skeleton from '../components/ui/Skeleton'
import { maxScore, scoreRule } from '../lib/judge'
import { toLevel, type ProblemLevel } from '../lib/problem'
import { verdictLabel } from '../lib/verdict'
import { useLang } from '../hooks/useLang'
import { t, type Message } from '../lib/i18n'
import { formatDateTime } from '../lib/datetime'
import type { BestScore, SubmissionDetail } from '../api/types'

const levels: ProblemLevel[] = ['Bronze', 'Normal', 'Gold']

const levelBarClass: Record<ProblemLevel, string> = {
  Bronze: 'bg-bronze',
  Normal: 'bg-normal',
  Gold: 'bg-gold',
}

/** 통과 개수는 제출 응답에만 있어서, 풀이 화면이 넘겨준 경우에만 알 수 있다. */
type JudgeResultState = { passedCount?: number; totalCount?: number } | null

export default function JudgeResultPage() {
  const lang = useLang()
  const { submissionId } = useParams()
  const navigate = useNavigate()
  const judged = useLocation().state as JudgeResultState
  const [submission, setSubmission] = useState<SubmissionDetail | null>(null)
  const [bestScores, setBestScores] = useState<BestScore[] | null>(null)
  const [bestFailed, setBestFailed] = useState(false)
  const [error, setError] = useState<Message | ''>('')
  const [refreshing, setRefreshing] = useState(false)
  const detailTokenRef = useRef(0)
  const openProblemIds = useOpenProblemIds()

  const id = Number(submissionId)

  const valid = Boolean(submissionId) && Number.isInteger(id) && id > 0

  const loadDetail = useCallback(async () => {
    if (!valid) {
      setError('존재하지 않는 제출이에요.')
      return
    }
    const token = detailTokenRef.current + 1
    detailTokenRef.current = token
    setError('')
    try {
      const detail = await submissionsApi.detail(id)
      if (detailTokenRef.current === token) setSubmission(detail)
    } catch (cause) {
      if (detailTokenRef.current === token) setError(getApiErrorMessage(cause, '채점 결과를 불러오지 못했어요.'))
    }
  }, [id, valid])

  useEffect(() => {
    setSubmission(null)
    void loadDetail()
  }, [loadDetail, lang])

  const loadBestScores = useCallback(async () => {
    try {
      setBestFailed(false)
      setBestScores(await submissionsApi.bestScores())
    } catch {
      setBestScores([])
      setBestFailed(true)
    }
  }, [])

  useEffect(() => {
    void loadBestScores()
  }, [loadBestScores])

  const bestByLevel = useMemo(() => {
    const best = new Map<ProblemLevel, BestScore>()
    for (const item of bestScores ?? []) best.set(toLevel(item.difficulty), item)
    return best
  }, [bestScores])

  if (error) {
    return (
      <div className="mt-[40px] flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card" role="status">
        <span aria-hidden="true">💡</span> {t(error)}
      </div>
    )
  }

  if (!submission) return <p className="pt-[40px] text-[15px] text-muted">{t('채점 결과를 불러오는 중이에요.')}</p>

  const level = toLevel(submission.difficulty)
  const accepted = submission.verdict === 'AC'
  const pending = submission.verdict === 'PENDING'
  const closed = openProblemIds?.has(submission.problemId) === false
  const total = bestByLevel.get(level)?.maxScore ?? maxScore(level)
  const myBest = bestByLevel.get(level)?.bestScore ?? null
  const isNewBest = myBest !== null && submission.score > 0 && submission.score >= myBest - 0.005

  const refresh = async () => {
    setRefreshing(true)
    await Promise.all([loadDetail(), loadBestScores()])
    setRefreshing(false)
  }

  return (
    <div>
      <Link to={`/problems/${submission.problemId}`} className="text-[14px] font-semibold text-muted">
        ‹ {t('{id}번 {title}', { id: submission.problemId, title: submission.problemTitle })}
      </Link>
      <h1 className="mt-[15px] text-[32px] leading-[39px] font-bold text-ink">{t('채점 결과')}</h1>

      <section
        className={`mt-[26px] flex flex-col items-start gap-[20px] rounded-card px-[20px] py-[24px] md:flex-row md:px-[40px] md:pt-[40px] md:pb-[19px] ${pending ? 'bg-[linear-gradient(104deg,#eef1f7_0%,#f8f9fc_100%)]' : accepted ? 'bg-[linear-gradient(104deg,#e9f8ef_0%,#f4fbf7_100%)]' : 'bg-[linear-gradient(104deg,#fdeeee_0%,#fdf6f6_100%)]'}`}
      >
        <span
          className={`flex size-[64px] shrink-0 items-center justify-center rounded-full text-[26px] font-bold text-white ${pending ? 'bg-line-strong' : accepted ? 'bg-success' : 'bg-danger'}`}
          aria-hidden="true"
        >
          {pending ? '◷' : accepted ? '✓' : '!'}
        </span>

        <div className="min-w-0">
          <h2 className={`text-[30px] leading-[36px] font-extrabold ${pending ? 'text-ink' : accepted ? 'text-success' : 'text-danger'}`}>
            {accepted ? 'Accepted' : verdictLabel(submission.verdict)}
          </h2>
          <p className="mt-[8px] text-[14px] leading-[18px] text-muted">
            {pending ? t('채점이 끝나면 점수가 올라와요') : accepted ? t('모든 테스트를 통과했어요') : closed ? t('마감된 문제라 다시 제출할 수 없어요') : t('다시 제출해 볼 수 있어요')} · {languageLabel(submission.language)} ·{' '}
            {formatDateTime(submission.submittedAt)}
          </p>
          {judged?.totalCount && !pending ? (
            <p className="mt-[8px] text-[14px] font-bold text-ink">
              {t('테스트 {total}개 중 {passed}개 통과', { total: judged.totalCount, passed: judged.passedCount ?? 0 })}
            </p>
          ) : null}

          <div className="mt-[22px] flex flex-wrap gap-[10px] whitespace-nowrap">
            {pending && (
              <button
                type="button"
                onClick={refresh}
                disabled={refreshing}
                className="h-[42px] rounded-control bg-ink px-[20px] text-[14px] font-bold text-white disabled:opacity-55"
              >
                {refreshing ? t('확인 중') : t('채점 결과 새로고침')}
              </button>
            )}
            <Link
              to={`/submissions/${submission.submissionId}/feedback`}
              className="h-[42px] rounded-control bg-brand px-[20px] text-[14px] leading-[42px] font-bold text-white"
            >
              {t('AI 피드백 보기')}
            </Link>
            <button
              type="button"
              onClick={() => navigate(`/problems/${submission.problemId}/solve?language=${submission.language}`)}
              className="h-[42px] rounded-control border border-line bg-surface px-[20px] text-[14px] font-bold text-ink"
            >
              {closed ? t('연습하기') : t('다시 제출')}
            </button>
          </div>
        </div>

        <div className="shrink-0 whitespace-nowrap md:ml-auto md:text-right">
          <span className="block text-[13px] font-medium text-muted">{t('이번 점수')}</span>
          <strong className="text-[46px] leading-[58px] font-extrabold text-ink">
            {submission.score.toFixed(2)}
            <span className="ml-[8px] text-[16px] font-bold text-subtle">/ {t('{score}점', { score: total })}</span>
          </strong>
          {!pending && myBest !== null && (
            <p className={`mt-[2px] text-[13px] ${isNewBest ? 'font-bold text-brand' : 'text-muted'}`}>
              {isNewBest ? t('내 {level} 최고 기록이에요!', { level }) : t('내 {level} 최고 기록 {score}점', { level, score: myBest.toFixed(2) })}
            </p>
          )}
        </div>
      </section>

      <div className="mt-[16px] flex items-start gap-[14px] rounded-card bg-brand-soft px-[20px] py-[16px]">
        <span className="flex size-[32px] shrink-0 items-center justify-center rounded-full bg-brand text-[13px] font-bold text-white" aria-hidden="true">
          !
        </span>
        <span>
          <strong className="block text-[14px] font-bold text-brand">{t('같은 문제는 마지막 제출 점수만 랭킹에 반영돼요')}</strong>
          {!closed && <span className="mt-[4px] block text-[13px] text-muted">{t('다시 제출하면 이 점수 대신 새 점수가 반영되니 신중하게 제출해 주세요.')}</span>}
        </span>
      </div>

      <h2 className="mt-[34px] text-[20px] font-bold text-ink">{t('제출한 코드')}</h2>
      <pre className="mt-[18px] max-h-[480px] overflow-auto rounded-card bg-[#111827] px-[28px] py-[24px] font-mono text-[13px] leading-[1.9] text-[#e5ebf5]" tabIndex={0} aria-label={t('제출한 코드')}>
        {submission.code}
      </pre>

      <h2 className="mt-[34px] text-[20px] font-bold text-ink">{t('내 난이도별 최고 기록')}</h2>
      <p className="mt-[6px] text-[13px] text-muted">{t('지금까지 제출한 모든 문제 기준이에요')}</p>
      <div className="mt-[18px] grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-3">
        {levels.map((item) => {
          const entry = bestByLevel.get(item)
          const best = entry?.bestScore ?? null
          const limit = entry?.maxScore ?? maxScore(item)
          return (
            <article key={item} className={`min-h-[200px] rounded-card px-[28px] py-[28px] shadow-card ${item === level ? 'ring-2 ring-brand bg-surface' : 'bg-surface'}`}>
              <Pill tone={item === level ? 'brand' : 'neutral'}>{item}</Pill>
              <p className="mt-[14px] text-[13px] text-muted">
                {t('기본 {base} + AI {ai}', scoreRule[item])}
              </p>
              <strong className="mt-[8px] block text-[34px] leading-[41px] font-extrabold text-ink">
                {bestScores === null ? <Skeleton className="inline-block h-[30px] w-[80px] align-middle" /> : best === null ? <span className="inline-block h-[4px] w-[26px] rounded-full bg-line-strong align-middle" /> : best.toFixed(2)}
                <span className="ml-[10px] text-[14px] font-bold text-subtle">/ {t('최대 {score}점', { score: limit })}</span>
              </strong>
              <div className="mt-[21px] h-[8px] w-full overflow-hidden rounded-full bg-pill">
                <div className={`h-full rounded-full ${levelBarClass[item]}`} style={{ width: `${Math.min(100, ((best ?? 0) / limit) * 100)}%` }} />
              </div>
              {bestScores !== null && best === null && <p className="mt-[8px] text-right text-[12px] text-subtle">{bestFailed ? t('최고 점수를 불러오지 못했어요') : t('아직 풀지 않았어요')}</p>}
            </article>
          )
        })}
      </div>
    </div>
  )
}
