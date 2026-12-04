import clsx from 'clsx'
import type { ProblemLevel } from '../../lib/problem'

const levelClass: Record<ProblemLevel, string> = {
  Bronze: 'bg-[rgba(163,115,74,0.14)] text-bronze',
  Normal: 'bg-[rgba(107,135,189,0.14)] text-normal',
  Gold: 'bg-[rgba(217,163,66,0.14)] text-gold',
}

export default function LevelPill({ level, className }: { level: ProblemLevel; className?: string }) {
  return <span className={clsx('inline-flex items-center rounded-full px-[12px] py-[5px] text-[12px] font-bold', levelClass[level], className)}>{level}</span>
}
