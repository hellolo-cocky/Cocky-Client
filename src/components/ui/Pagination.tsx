import clsx from 'clsx'
import { t } from '../../lib/i18n'

type PaginationProps = {
  page: number
  totalPages: number
  onChange: (page: number) => void
  className?: string
}

const WINDOW_SIZE = 5

function pageWindow(page: number, totalPages: number) {
  const start = Math.max(0, Math.min(page - Math.floor(WINDOW_SIZE / 2), totalPages - WINDOW_SIZE))
  const length = Math.min(WINDOW_SIZE, totalPages)
  return Array.from({ length }, (_, index) => start + index)
}

export default function Pagination({ page, totalPages, onChange, className }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav className={clsx('inline-flex items-center gap-[4px] rounded-control bg-surface px-[8px] py-[6px] shadow-card', className)} aria-label={t('페이지 이동')}>
      <button type="button" className="size-[36px] rounded-chip text-[14px] font-bold text-muted disabled:opacity-40" onClick={() => onChange(page - 1)} disabled={page === 0} aria-label={t('이전 페이지')}>
        ‹
      </button>
      {pageWindow(page, totalPages).map((item) => (
        <button
          key={item}
          type="button"
          aria-current={item === page ? 'page' : undefined}
          className={clsx('size-[36px] rounded-chip text-[14px] font-bold', item === page ? 'bg-ink text-white' : 'text-muted')}
          onClick={() => onChange(item)}
        >
          {item + 1}
        </button>
      ))}
      <button type="button" className="size-[36px] rounded-chip text-[14px] font-bold text-muted disabled:opacity-40" onClick={() => onChange(page + 1)} disabled={page === totalPages - 1} aria-label={t('다음 페이지')}>
        ›
      </button>
    </nav>
  )
}
