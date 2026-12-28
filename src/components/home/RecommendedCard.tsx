import { Link } from 'react-router-dom'
import LevelPill from '../ui/LevelPill'
import { t } from '../../lib/i18n'
import type { ProblemLevel } from '../../lib/problem'

export type RecommendedProblem = {
  id: number
  title: string
  level: ProblemLevel
  tags: string[]
  accuracy?: number
}

export default function RecommendedCard({ problem }: { problem: RecommendedProblem }) {
  return (
    <article className="relative h-[176px] w-full sm:w-[calc(50%-8px)] overflow-hidden rounded-card bg-surface shadow-card">
      <div className="px-[28px] pt-[28px]">
        <LevelPill level={problem.level} />
        <h3 className="mt-[12px] truncate text-[20px] font-bold text-ink">
          {t('{id}번 {title}', { id: problem.id, title: problem.title })}
        </h3>
        <p className="mt-[12px] truncate text-[14px] text-muted">{problem.tags.join(' · ') || t('태그 없음')}</p>
      </div>
      <div className="absolute inset-x-[28px] bottom-[24px] flex items-center">
        <span className="text-[13px] font-medium text-subtle">{t('정답률')}</span>
        <strong className="ml-[12px] text-[16px] font-bold text-ink">{problem.accuracy === undefined ? '—' : `${problem.accuracy.toFixed(1)}%`}</strong>
        <Link to={`/problems/${problem.id}`} className="ml-auto text-[14px] font-bold text-brand">
          {t('풀기 →')}
        </Link>
      </div>
    </article>
  )
}
