import { Link } from 'react-router-dom'
import LevelLabel from '../ui/LevelLabel'
import Pill from '../ui/Pill'
import { t } from '../../lib/i18n'
import type { ProblemLevel } from '../../lib/problem'

export type ProblemRowItem = {
  id: number
  title: string
  level: ProblemLevel
  tags: string[]
  accuracy?: number
}

export default function ProblemRow({ problem }: { problem: ProblemRowItem }) {
  return (
    <article className="flex w-full items-center gap-[14px] overflow-hidden rounded-card bg-surface px-[18px] py-[16px] shadow-card sm:px-[28px] xl:h-[84px] xl:gap-[28px] xl:py-0">
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[15px] font-bold text-ink sm:text-[17px]">
          {t('{id}번 {title}', { id: problem.id, title: problem.title })}
        </h3>
        <div className="mt-[7px] flex flex-wrap gap-[6px]">
          {problem.tags.slice(0, 3).map((tag) => (
            <Pill key={tag}>{tag}</Pill>
          ))}
        </div>
      </div>
      <div className="w-[76px] shrink-0 sm:w-[92px]">
        <LevelLabel level={problem.level} />
        <span className="mt-[2px] block text-[12px] whitespace-nowrap text-muted lg:hidden">
          <span className="sr-only sm:not-sr-only">{t('정답률')} </span>
          {problem.accuracy === undefined ? '—' : `${problem.accuracy.toFixed(1)}%`}
        </span>
      </div>
      <div className="hidden w-[88px] shrink-0 lg:block">
        <span className="block text-[12px] font-medium text-subtle">{t('정답률')}</span>
        <strong className="text-[17px] font-bold text-ink">{problem.accuracy === undefined ? '—' : `${problem.accuracy.toFixed(1)}%`}</strong>
      </div>
      <Link to={`/problems/${problem.id}`} className="shrink-0 text-[14px] font-bold text-brand">
        {t('풀기 →')}
      </Link>
    </article>
  )
}
