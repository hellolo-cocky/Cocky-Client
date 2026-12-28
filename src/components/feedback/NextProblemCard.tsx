import { Link } from 'react-router-dom'
import LevelPill from '../ui/LevelPill'
import { languageLabel } from '../../lib/language'
import { toLevel } from '../../lib/problem'
import { t } from '../../lib/i18n'
import type { NextProblem } from '../../lib/recommend'

export default function NextProblemCard({ next: { problem, reason } }: { next: NextProblem }) {
  return (
    <div className="mt-[26px] border-t border-line pt-[22px]">
      <h3 className="text-[15px] font-bold text-ink">{t('나에게 맞는 다음 문제')}</h3>
      <Link to={`/problems/${problem.problemId}`} className="mt-[12px] block rounded-control border border-line px-[20px] py-[18px] hover:border-brand">
        <span className="flex items-center gap-[10px]">
          <LevelPill level={toLevel(problem.difficulty)} />
          <span className="text-[13px] text-muted">{languageLabel(problem.language)}</span>
          <span className="ml-auto text-[14px] font-bold text-brand">{t('풀기 →')}</span>
        </span>
        <strong className="mt-[12px] block text-[16px] leading-[1.4] font-bold break-words text-ink">
          {t('{id}번 {title}', { id: problem.problemId, title: problem.title })}
        </strong>
        <span className="mt-[6px] block text-[14px] leading-[1.6] text-muted">{reason}</span>
      </Link>
    </div>
  )
}
