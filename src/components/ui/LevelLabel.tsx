import clsx from 'clsx'
import type { ProblemLevel } from '../../lib/problem'

const levelClass: Record<ProblemLevel, string> = {
  Bronze: 'text-bronze',
  Normal: 'text-normal',
  Gold: 'text-gold',
}

export default function LevelLabel({ level, className }: { level: ProblemLevel; className?: string }) {
  return <span className={clsx('text-[13px] font-bold', levelClass[level], className)}>{level}</span>
}
