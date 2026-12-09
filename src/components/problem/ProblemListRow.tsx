import { Link } from 'react-router-dom'
import LevelLabel from '../ui/LevelLabel'
import Pill from '../ui/Pill'
import { languageLabel } from '../../lib/language'
import type { ProblemLevel } from '../../lib/problem'

export type ProblemListRowItem = {
  id: number
  title: string
  level: ProblemLevel
  tags: string[]
  language: string
  accuracy?: number
}

export default function ProblemListRow({ problem }: { problem: ProblemListRowItem }) {
  return (
    <article className="flex h-[80px] w-full items-center rounded-card bg-surface px-[28px] shadow-card">
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[17px] font-bold text-ink">
          {problem.id}번 {problem.title}
        </h3>
        <div className="mt-[8px] flex gap-[6px]">
          {problem.tags.slice(0, 3).map((tag) => (
            <Pill key={tag}>{tag}</Pill>
          ))}
          <Pill tone="brand">{languageLabel(problem.language)}</Pill>
        </div>
      </div>

      <LevelLabel level={problem.level} className="w-[120px] shrink-0 text-center" />

      <div className="w-[120px] shrink-0">
        <span className="block text-[12px] font-medium text-subtle">정답률</span>
        <strong className="text-[17px] font-bold text-ink">{problem.accuracy === undefined ? '—' : `${problem.accuracy.toFixed(1)}%`}</strong>
      </div>

      <Link
        to={`/problems/${problem.id}`}
        className="h-[38px] w-[72px] shrink-0 rounded-control bg-brand text-center text-[14px] leading-[38px] font-bold text-white"
      >
        풀기
      </Link>
    </article>
  )
}
