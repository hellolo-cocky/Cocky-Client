import clsx from 'clsx'

type PaginationProps = {
  page: number
  totalPages: number
  onChange: (page: number) => void
  className?: string
}

export default function Pagination({ page, totalPages, onChange, className }: PaginationProps) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, index) => index)

  return (
    <nav className={clsx('inline-flex items-center gap-[4px] rounded-control bg-surface px-[8px] py-[6px] shadow-card', className)} aria-label="페이지 이동">
      <button type="button" className="size-[36px] rounded-chip text-[14px] font-bold text-muted disabled:opacity-40" onClick={() => onChange(page - 1)} disabled={page === 0} aria-label="이전 페이지">
        ‹
      </button>
      {pages.map((item) => (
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
      <button type="button" className="size-[36px] rounded-chip text-[14px] font-bold text-muted disabled:opacity-40" onClick={() => onChange(page + 1)} disabled={page === totalPages - 1} aria-label="다음 페이지">
        ›
      </button>
    </nav>
  )
}
