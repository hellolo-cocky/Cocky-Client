import { Link } from 'react-router-dom'
import LevelLabel from '../ui/LevelLabel'
import Pill from '../ui/Pill'
import { languageLabel } from '../../lib/language'
import { t } from '../../lib/i18n'
import type { ProblemLevel } from '../../lib/problem'

export type ProblemListRowItem = {
  id: number
  title: string
  level: ProblemLevel
  tags: string[]
  language: string
  accuracy?: number
}

type ProblemListRowProps = {
  problem: ProblemListRowItem
  /** 이번 회차 문제인지. 아직 모르면 표시하지 않는다. */
  open?: boolean
  /** 가장 최근 제출이 정답인 문제인지. */
  solved?: boolean
}

export default function ProblemListRow({ problem, open, solved }: ProblemListRowProps) {
  return (
    <article className="flex w-full items-center gap-[12px] rounded-card bg-surface px-[18px] py-[16px] shadow-card sm:px-[28px] xl:h-[80px] xl:gap-0 xl:py-0">
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[15px] font-bold text-ink sm:text-[17px]">
          {t('{id}번 {title}', { id: problem.id, title: problem.title })}
        </h3>
        <div className="mt-[8px] flex flex-wrap gap-[6px]">
          {solved && <Pill tone="success">{t('✓ 해결')}</Pill>}
          {open !== undefined && <Pill tone={open ? 'success' : undefined}>{open ? t('오늘') : t('마감')}</Pill>}
          {problem.tags.slice(0, 3).map((tag) => (
            <Pill key={tag}>{tag}</Pill>
          ))}
          <Pill tone="brand">{languageLabel(problem.language)}</Pill>
        </div>
      </div>

      <div className="w-[72px] shrink-0 text-center sm:w-[120px]">
        <LevelLabel level={problem.level} />
        <span className="mt-[2px] block text-[12px] whitespace-nowrap text-muted lg:hidden">
          <span className="sr-only sm:not-sr-only">{t('정답률')} </span>
          {problem.accuracy === undefined ? '—' : `${problem.accuracy.toFixed(1)}%`}
        </span>
      </div>

      <div className="hidden w-[120px] shrink-0 lg:block">
        <span className="block text-[12px] font-medium text-subtle">{t('정답률')}</span>
        <strong className="text-[17px] font-bold text-ink">{problem.accuracy === undefined ? '—' : `${problem.accuracy.toFixed(1)}%`}</strong>
      </div>

      <Link
        to={`/problems/${problem.id}`}
        className="h-[38px] w-[72px] shrink-0 rounded-control bg-brand text-center text-[14px] leading-[38px] font-bold text-white"
      >
        {t('풀기')}
      </Link>
    </article>
  )
}
