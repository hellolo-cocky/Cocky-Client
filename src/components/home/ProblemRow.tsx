import { Link } from 'react-router-dom'
import LevelLabel from '../ui/LevelLabel'
import Pill from '../ui/Pill'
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
    <article className="flex h-[84px] w-full items-center gap-[28px] overflow-hidden rounded-card bg-surface px-[28px] shadow-card">
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[17px] font-bold text-ink">
          {problem.id}번 {problem.title}
        </h3>
        <div className="mt-[7px] flex gap-[6px]">
          {problem.tags.slice(0, 3).map((tag) => (
            <Pill key={tag}>{tag}</Pill>
          ))}
        </div>
      </div>
      <div className="w-[92px] shrink-0">
        <LevelLabel level={problem.level} />
      </div>
      <div className="w-[88px] shrink-0">
        <span className="block text-[12px] font-medium text-subtle">정답률</span>
        <strong className="text-[17px] font-bold text-ink">{problem.accuracy === undefined ? '—' : `${problem.accuracy.toFixed(1)}%`}</strong>
      </div>
      <Link to={`/problems/${problem.id}`} className="shrink-0 text-[14px] font-bold text-brand">
        풀기 →
      </Link>
    </article>
  )
}
