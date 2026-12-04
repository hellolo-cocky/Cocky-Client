import { Link } from 'react-router-dom'
import LevelPill from '../ui/LevelPill'
import { AI_SCORE_MAX } from '../../lib/feedback'
import { languageLabel } from '../../lib/language'
import { toLevel } from '../../lib/problem'
import type { SubmissionSummary } from '../../api/types'

export default function SundayFeedbackRow({ submission }: { submission: SubmissionSummary }) {
  return (
    <article className="flex items-center rounded-card bg-surface px-[26px] py-[22px] shadow-card">
      <LevelPill level={toLevel(submission.difficulty)} className="shrink-0" />

      <div className="ml-[18px] min-w-0 flex-1">
        <h3 className="truncate text-[17px] font-bold text-ink">
          {submission.problemId}번 {submission.problemTitle}
        </h3>
        <p className="mt-[8px] text-[13px] text-subtle">
          {languageLabel(submission.language)} · {new Date(submission.submittedAt).toLocaleDateString('ko-KR')} 제출
        </p>
      </div>

      <div className="ml-[18px] w-[120px] shrink-0 text-right">
        <span className="text-[13px] text-muted">AI 점수</span>
        <strong className="mt-[4px] block text-[17px] font-bold text-ink">
          {submission.aiScore === null ? '—' : submission.aiScore.toFixed(2)}
          <span className="ml-[4px] text-[13px] font-bold text-subtle">/ {AI_SCORE_MAX}</span>
        </strong>
      </div>

      <Link
        to={`/submissions/${submission.submissionId}/feedback`}
        className="ml-[22px] h-[42px] shrink-0 rounded-control border border-line bg-surface px-[18px] text-[14px] leading-[42px] font-bold text-ink"
      >
        피드백 보기
      </Link>
    </article>
  )
}
