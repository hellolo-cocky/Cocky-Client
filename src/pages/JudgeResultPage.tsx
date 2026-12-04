import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { submissionsApi } from '../api/services'
import Pill from '../components/ui/Pill'
import { languageLabel } from '../lib/language'
import { maxScore, scoreRule } from '../lib/judge'
import { toLevel, type ProblemLevel } from '../lib/problem'
import { loadSubmissionHistory } from '../lib/submissionHistory'
import { verdictLabel } from '../lib/verdict'
import type { SubmissionDetail, SubmissionSummary } from '../api/types'

const levels: ProblemLevel[] = ['Bronze', 'Normal', 'Gold']

const levelBarClass: Record<ProblemLevel, string> = {
  Bronze: 'bg-bronze',
  Normal: 'bg-normal',
  Gold: 'bg-gold',
}

export default function JudgeResultPage() {
  const { submissionId } = useParams()
  const navigate = useNavigate()
  const [submission, setSubmission] = useState<SubmissionDetail | null>(null)
  const [history, setHistory] = useState<SubmissionSummary[]>([])
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const detailTokenRef = useRef(0)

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
  }, [loadDetail])

  useEffect(() => {
    let active = true
    loadSubmissionHistory()
      .then((content) => {
        if (active) setHistory(content)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  const bestByLevel = useMemo(() => {
    const best: Record<ProblemLevel, number | null> = { Bronze: null, Normal: null, Gold: null }
    for (const item of history) {
      const level = toLevel(item.difficulty)
      if (best[level] === null || item.score > (best[level] as number)) best[level] = item.score
    }
    return best
  }, [history])

  if (error) {
    return (
      <p className="pt-[40px] text-[15px] text-danger" role="alert">
        {error}
      </p>
    )
  }

  if (!submission) return <p className="pt-[40px] text-[15px] text-muted">채점 결과를 불러오는 중이에요.</p>

  const level = toLevel(submission.difficulty)
  const accepted = submission.verdict === 'AC'
  const pending = submission.verdict === 'PENDING'
  const total = maxScore(level)

  const refresh = async () => {
    setRefreshing(true)
    await loadDetail()
    setRefreshing(false)
  }

  return (
    <div className="pt-[8px]">
      <Link to={`/problems/${submission.problemId}`} className="text-[14px] font-semibold text-muted">
        ‹ {submission.problemId}번 {submission.problemTitle}
      </Link>
      <h1 className="mt-[12px] text-[32px] font-bold text-ink">채점 결과</h1>

      <section
        className={`mt-[26px] flex items-center rounded-card px-[36px] py-[34px] ${pending ? 'bg-[linear-gradient(104deg,#eef1f7_0%,#f8f9fc_100%)]' : accepted ? 'bg-[linear-gradient(104deg,#e9f8ef_0%,#f4fbf7_100%)]' : 'bg-[linear-gradient(104deg,#fdeeee_0%,#fdf6f6_100%)]'}`}
      >
        <span
          className={`flex size-[52px] shrink-0 items-center justify-center rounded-full text-[22px] font-bold text-white ${pending ? 'bg-line-strong' : accepted ? 'bg-success' : 'bg-danger'}`}
          aria-hidden="true"
        >
          {pending ? '◷' : accepted ? '✓' : '!'}
        </span>

        <div className="ml-[24px]">
          <h2 className={`text-[26px] font-extrabold ${pending ? 'text-ink' : accepted ? 'text-success' : 'text-danger'}`}>
            {accepted ? 'Accepted' : verdictLabel(submission.verdict)}
          </h2>
          <p className="mt-[8px] text-[14px] text-muted">
            {pending ? '채점이 끝나면 점수가 올라와요' : accepted ? '모든 테스트를 통과했어요' : '다시 제출해 볼 수 있어요'} · {languageLabel(submission.language)} ·{' '}
            {new Date(submission.submittedAt).toLocaleString('ko-KR')}
          </p>

          <div className="mt-[18px] flex gap-[10px]">
            {pending && (
              <button
                type="button"
                onClick={refresh}
                disabled={refreshing}
                className="h-[42px] rounded-control bg-ink px-[20px] text-[14px] font-bold text-white disabled:opacity-55"
              >
                {refreshing ? '확인 중' : '채점 결과 새로고침'}
              </button>
            )}
            <button
              type="button"
              disabled
              title="AI 피드백 화면은 준비 중이에요"
              className="h-[42px] rounded-control bg-brand px-[20px] text-[14px] font-bold text-white disabled:opacity-55"
            >
              AI 피드백 보기
            </button>
            <button
              type="button"
              onClick={() => navigate(`/problems/${submission.problemId}/solve?language=${submission.language}`)}
              className="h-[42px] rounded-control border border-line bg-surface px-[20px] text-[14px] font-bold text-ink"
            >
              코드 수정
            </button>
            <button
              type="button"
              onClick={() => navigate(`/problems/${submission.problemId}/solve?language=${submission.language}`)}
              className="h-[42px] rounded-control border border-line bg-surface px-[20px] text-[14px] font-bold text-ink"
            >
              다시 제출
            </button>
          </div>
        </div>

        <div className="ml-auto text-right">
          <span className="block text-[13px] font-medium text-muted">이번 점수</span>
          <strong className="text-[40px] leading-[1.2] font-extrabold text-ink">
            {submission.score.toFixed(2)}
            <span className="ml-[8px] text-[16px] font-bold text-subtle">/ {total}점</span>
          </strong>
        </div>
      </section>

      <div className="mt-[16px] flex items-start gap-[14px] rounded-card bg-brand-soft px-[24px] py-[18px]">
        <span className="mt-[2px] flex size-[22px] shrink-0 items-center justify-center rounded-full bg-brand text-[13px] font-bold text-white" aria-hidden="true">
          !
        </span>
        <span>
          <strong className="block text-[14px] font-bold text-brand">같은 문제는 마지막 제출 점수만 랭킹에 반영돼요</strong>
          <span className="mt-[4px] block text-[13px] text-muted">다시 제출하면 이 점수 대신 새 점수가 반영되니 신중하게 제출해 주세요.</span>
        </span>
      </div>

      <h2 className="mt-[34px] text-[20px] font-bold text-ink">난이도별 최고 점수</h2>
      <div className="mt-[18px] grid grid-cols-3 gap-[16px]">
        {levels.map((item) => {
          const best = bestByLevel[item]
          const limit = maxScore(item)
          return (
            <article key={item} className="rounded-card bg-surface px-[26px] py-[24px] shadow-card">
              <Pill className={item === level ? 'bg-brand-soft text-brand' : undefined}>{item}</Pill>
              <p className="mt-[14px] text-[13px] text-muted">
                기본 {scoreRule[item].base} + AI {scoreRule[item].ai}
              </p>
              <strong className="mt-[6px] block text-[30px] font-extrabold text-ink">
                {best === null ? <span className="inline-block h-[4px] w-[26px] rounded-full bg-line-strong align-middle" /> : best.toFixed(2)}
                <span className="ml-[10px] text-[14px] font-bold text-subtle">/ 최대 {limit}점</span>
              </strong>
              <div className="mt-[16px] h-[6px] w-full overflow-hidden rounded-full bg-pill">
                <div className={`h-full rounded-full ${levelBarClass[item]}`} style={{ width: `${Math.min(100, ((best ?? 0) / limit) * 100)}%` }} />
              </div>
              {best === null && <p className="mt-[8px] text-right text-[12px] text-subtle">아직 풀지 않았어요</p>}
            </article>
          )
        })}
      </div>
    </div>
  )
}
