import { Link } from 'react-router-dom'
import LevelPill from '../ui/LevelPill'
import { AI_SCORE_MAX } from '../../lib/feedback'
import { languageLabel } from '../../lib/language'
import { toLevel } from '../../lib/problem'
import type { SubmissionSummary } from '../../api/types'

export default function SundayFeedbackRow({ submission }: { submission: SubmissionSummary }) {
  return (
    <article className="flex flex-wrap items-center gap-y-[12px] rounded-card bg-surface px-[18px] py-[18px] shadow-card sm:flex-nowrap sm:px-[26px] sm:py-[22px]">
      <LevelPill level={toLevel(submission.difficulty)} className="shrink-0" />

      <div className="min-w-0 flex-1 basis-[60%] pl-[12px] sm:ml-[18px] sm:basis-auto sm:pl-0">
        <h3 className="truncate text-[17px] font-bold text-ink">
          {submission.problemId}번 {submission.problemTitle}
        </h3>
        <p className="mt-[8px] text-[13px] text-subtle">
          {languageLabel(submission.language)} · {new Date(submission.submittedAt).toLocaleDateString('ko-KR')} 제출
        </p>
      </div>

      <div className="ml-auto w-[120px] shrink-0 text-right sm:ml-[18px]">
        <span className="text-[13px] text-muted">AI 점수</span>
        <strong className="mt-[4px] block text-[17px] font-bold text-ink">
          {submission.aiScore === null ? '—' : submission.aiScore.toFixed(2)}
          <span className="ml-[4px] text-[13px] font-bold text-subtle">/ {AI_SCORE_MAX}</span>
        </strong>
      </div>

      <Link
        to={`/submissions/${submission.submissionId}/feedback`}
        className="ml-auto h-[42px] shrink-0 sm:ml-[22px] rounded-control border border-line bg-surface px-[18px] text-[14px] leading-[42px] font-bold text-ink"
      >
        피드백 보기
      </Link>
    </article>
  )
}
