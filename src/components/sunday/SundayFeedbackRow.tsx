import { Link } from 'react-router-dom'
import LevelPill from '../ui/LevelPill'
import { AI_SCORE_MAX } from '../../lib/feedback'
import { languageLabel } from '../../lib/language'
import { toLevel } from '../../lib/problem'
import { t } from '../../lib/i18n'
import { formatDate } from '../../lib/datetime'
import type { SubmissionSummary } from '../../api/types'

export default function SundayFeedbackRow({ submission }: { submission: SubmissionSummary }) {
  return (
    <article className="flex flex-wrap items-center gap-y-[12px] rounded-card bg-surface px-[18px] py-[18px] shadow-card sm:flex-nowrap sm:px-[26px] sm:py-[22px]">
      <LevelPill level={toLevel(submission.difficulty)} className="shrink-0" />

      <div className="min-w-0 flex-1 basis-[60%] pl-[12px] sm:ml-[18px] sm:basis-auto sm:pl-0">
        <h3 className="truncate text-[17px] font-bold text-ink">
          {t('{id}번 {title}', { id: submission.problemId, title: submission.problemTitle })}
        </h3>
        <p className="mt-[8px] text-[13px] text-subtle">
          {languageLabel(submission.language)} · {t('{time} 제출', { time: formatDate(submission.submittedAt) })}
        </p>
      </div>

      <div className="ml-auto w-[120px] shrink-0 text-right sm:ml-[18px]">
        <span className="text-[13px] text-muted">{t('AI 점수')}</span>
        <strong className="mt-[4px] block text-[17px] font-bold text-ink">
          {submission.aiScore === null ? '—' : submission.aiScore.toFixed(2)}
          <span className="ml-[4px] text-[13px] font-bold text-subtle">/ {AI_SCORE_MAX}</span>
        </strong>
      </div>

      <Link
        to={`/submissions/${submission.submissionId}/feedback`}
        className="ml-auto h-[42px] shrink-0 sm:ml-[22px] rounded-control border border-line bg-surface px-[18px] text-[14px] leading-[42px] font-bold text-ink"
      >
        {t('피드백 보기')}
      </Link>
    </article>
  )
}
