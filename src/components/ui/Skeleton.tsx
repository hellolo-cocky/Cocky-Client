import clsx from 'clsx'

export default function Skeleton({ className }: { className?: string }) {
  return <span className={clsx('block animate-pulse rounded-chip bg-line/60', className)} aria-hidden="true" />
}
