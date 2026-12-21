export default function EmptyResult({ title, description, actionLabel, onAction }: { title: string; description: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <div className="flex min-h-[400px] w-full flex-col items-center justify-center rounded-card bg-surface py-[80px] shadow-card">
      <span className="flex size-[52px] items-center justify-center rounded-full bg-pill text-[20px] text-muted" aria-hidden="true">
        ⌕
      </span>
      <strong className="mt-[22px] text-[18px] font-bold text-ink">{title}</strong>
      <p className="mt-[10px] text-[14px] text-muted">{description}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="mt-[26px] h-[40px] rounded-control bg-brand px-[20px] text-[14px] font-bold text-white">
          {actionLabel}
        </button>
      )}
    </div>
  )
}
