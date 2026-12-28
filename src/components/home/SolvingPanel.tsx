import clsx from 'clsx'
import { Link } from 'react-router-dom'
import LevelPill from '../ui/LevelPill'
import { formatScore } from '../../lib/ranking'
import Skeleton from '../ui/Skeleton'
import type { ProblemLevel } from '../../lib/problem'
import { t, type Message } from '../../lib/i18n'
import type { Verdict } from '../../api/types'

export type SubmissionView = {
  verdict: Verdict
  score: number
  passedCount?: number
  totalCount?: number
}

export type SolvingProblem = {
  id: number
  title: string
  level: ProblemLevel
  /** 마지막으로 제출한 언어 */
  language: string
}

type SolvingPanelProps = {
  loading: boolean
  problem: SolvingProblem | null
  submission: SubmissionView | null
  error: Message | ''
  language: string
  /** 마감돼서 더 제출할 수 없는 문제인지 */
  closed: boolean
  code: string
  onCodeChange: (code: string) => void
  onSubmit: () => void
  submitting: boolean
}

const verdictLabel: Record<Exclude<Verdict, 'PENDING'>, string> = {
  AC: '✓  Accepted',
  WA: '✗  Wrong Answer',
  TLE: '✗  Time Limit',
  RE: '✗  Runtime Error',
  CE: '✗  Compile Error',
}

export default function SolvingPanel({ loading, problem, submission, error, language, closed, code, onCodeChange, onSubmit, submitting }: SolvingPanelProps) {
  // 코드도 함께 가려서, 불러온 코드가 입력하던 내용을 덮어쓰지 않게 한다.
  if (loading) {
    return (
      <div className="grid w-full grid-cols-1 gap-[16px] sm:grid-cols-2">
        <Skeleton className="h-[150px] rounded-card" />
        <Skeleton className="h-[150px] rounded-card" />
        <Skeleton className="h-[200px] rounded-card sm:col-span-2" />
      </div>
    )
  }

  const accepted = submission?.verdict === 'AC'

  return (
    <div className="flex w-full flex-col gap-[16px]">
      <div className="flex flex-col gap-[16px] sm:flex-row">
        <article className="h-[150px] min-w-0 sm:flex-1 overflow-hidden rounded-card bg-surface px-[28px] pt-[28px] shadow-card">
          {problem ? (
            <>
              <LevelPill level={problem.level} />
              <h3 className="mt-[8px] truncate text-[22px] font-bold text-ink">
                {t('{id}번 {title}', { id: problem.id, title: problem.title })}
              </h3>
              <p className="mt-[10px] truncate text-[14px] text-muted">{t('마지막 제출 언어: {language}', { language: problem.language })}</p>
            </>
          ) : (
            <p className="text-[14px] text-muted">{t('아직 풀던 문제가 없어요. 추천 문제부터 시작해 보세요.')}</p>
          )}
        </article>

        <article className="h-[150px] min-w-0 sm:flex-1 overflow-hidden rounded-card bg-surface px-[28px] pt-[28px] shadow-card" aria-live="polite">
          <p className="text-[15px] font-medium text-muted">{t('제출 결과')}</p>
          {error ? (
            <p className="mt-[20px] text-[14px] font-medium text-danger">{t(error)}</p>
          ) : submission ? (
            <>
              <span
                className={clsx(
                  'mt-[14px] inline-flex rounded-full px-[14px] py-[6px] text-[14px] font-bold',
                  accepted ? 'bg-[#dbf7e5] text-[#17994d]' : 'bg-danger-soft text-danger',
                )}
              >
                {submission.verdict === 'PENDING' ? t('채점 중') : verdictLabel[submission.verdict]}
              </span>
              <p className="mt-[16px] text-[14px] font-medium text-muted">
                {submission.totalCount === undefined ? '' : `${t('테스트 케이스 {passed}/{total} 통과', { passed: submission.passedCount ?? 0, total: submission.totalCount })}  ·  `}
                {formatScore(Number(submission.score))}
              </p>
            </>
          ) : (
            <p className="mt-[20px] text-[14px] font-medium text-muted">{t('아직 제출 기록이 없습니다.')}</p>
          )}
        </article>
      </div>

      <div className="relative h-[200px] w-full overflow-hidden rounded-card bg-[#0f1421]">
        <div className="flex items-center gap-[8px] pt-[22px] pl-[24px]">
          <i className="size-[10px] rounded-full bg-[#ff5f57]" />
          <i className="size-[10px] rounded-full bg-[#febc2e]" />
          <i className="size-[10px] rounded-full bg-[#28c840]" />
          <span className="ml-[26px] text-[12px] font-bold text-[#99a6bf]">{language}</span>
          {closed && <span className="ml-[10px] text-[12px] text-[#f2c75c]">{t('마감된 문제라 제출할 수 없어요')}</span>}
        </div>
        <textarea
          className="mt-[18px] h-[104px] w-full resize-none bg-transparent pr-[160px] pl-[24px] font-mono text-[15px] leading-[1.75] text-[#e0e5f2] outline-none"
          value={code}
          onChange={(event) => onCodeChange(event.target.value)}
          spellCheck={false}
          aria-label={t('풀이 코드')}
        />
        {closed ? (
          <Link
            to="/problems?tab=recommended"
            className="absolute right-[24px] bottom-[24px] h-[44px] rounded-control bg-white px-[16px] text-[14px] leading-[44px] font-bold text-ink"
          >
            {t('오늘 문제 보러 가기')}
          </Link>
        ) : (
          <button
            type="button"
            onClick={onSubmit}
            disabled={submitting || !problem}
            className="absolute right-[24px] bottom-[24px] h-[44px] w-[112px] rounded-control bg-white text-[14px] font-bold text-ink disabled:opacity-50"
          >
            {submitting ? t('제출 중') : t('제출하기')}
          </button>
        )}
      </div>
    </div>
  )
}
