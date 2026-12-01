import clsx from 'clsx'
import type { ReactNode } from 'react'

type PillTone = 'neutral' | 'brand' | 'danger' | 'success'

const toneClass: Record<PillTone, string> = {
  neutral: 'bg-pill text-muted',
  brand: 'bg-brand-soft text-brand',
  danger: 'bg-danger-soft text-danger',
  success: 'bg-success-soft text-success',
}

export default function Pill({ tone = 'neutral', className, children }: { tone?: PillTone; className?: string; children: ReactNode }) {
  return (
    <span className={clsx('inline-flex items-center rounded-full px-[9px] py-[3px] text-[12px] font-bold whitespace-nowrap', toneClass[tone], className)}>
      {children}
    </span>
  )
}
