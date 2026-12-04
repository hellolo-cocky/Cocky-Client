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
    <article className="relative h-[84px] w-full overflow-hidden rounded-card bg-surface shadow-card">
      <div className="absolute left-[28px] top-[20px] w-[540px]">
        <h3 className="truncate text-[17px] font-bold text-ink">
          {problem.id}번 {problem.title}
        </h3>
        <div className="mt-[7px] flex gap-[6px]">
          {problem.tags.slice(0, 3).map((tag) => (
            <Pill key={tag}>{tag}</Pill>
          ))}
        </div>
      </div>
      <div className="absolute left-[596px] top-[33px]">
        <LevelLabel level={problem.level} />
      </div>
      <div className="absolute left-[706px] top-[22px]">
        <span className="block text-[12px] font-medium text-subtle">정답률</span>
        <strong className="text-[17px] font-bold text-ink">{problem.accuracy === undefined ? '—' : `${problem.accuracy.toFixed(1)}%`}</strong>
      </div>
      <Link to={`/problems/${problem.id}`} className="absolute left-[822px] top-[33px] text-[14px] font-bold text-brand">
        풀기 →
      </Link>
    </article>
  )
}
