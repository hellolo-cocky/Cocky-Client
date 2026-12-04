import clsx from 'clsx'
import type { HTMLAttributes } from 'react'

export default function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('rounded-card bg-surface shadow-card', className)} {...props} />
}
