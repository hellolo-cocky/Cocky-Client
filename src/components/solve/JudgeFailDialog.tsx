import { useEffect, useRef } from 'react'
import { t } from '../../lib/i18n'

type JudgeFailDialogProps = {
  title: string
  description: string
  onEdit: () => void
  /** 없으면 다시 제출해도 소용없는 실패라서 버튼을 보여주지 않는다. */
  onRetry?: () => void
  retrying?: boolean
}

export default function JudgeFailDialog({ title, description, onEdit, onRetry, retrying }: JudgeFailDialogProps) {
  const mainRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    mainRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEdit()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onEdit])

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-ink/45 px-[24px]">
      <div className="w-full max-w-[400px] rounded-card bg-surface px-[36px] py-[34px] text-center shadow-card" role="alertdialog" aria-modal="true" aria-label={title}>
        <span className="mx-auto flex size-[60px] items-center justify-center rounded-full bg-danger-soft text-[24px] font-bold text-danger" aria-hidden="true">
          !
        </span>
        <h2 className="mt-[22px] text-[19px] font-bold text-ink">{title}</h2>
        <p className="mt-[12px] text-[14px] leading-[1.6] whitespace-pre-line text-muted">{description}</p>

        <div className="mt-[26px] flex gap-[12px]">
          <button ref={onRetry ? undefined : mainRef} type="button" onClick={onEdit} className="h-[46px] flex-1 rounded-control border border-line bg-surface text-[15px] font-bold text-ink">
            {t('코드 수정')}
          </button>
          {onRetry && (
            <button
              ref={mainRef}
              type="button"
              onClick={onRetry}
              disabled={retrying}
              className="h-[46px] flex-1 rounded-control bg-brand text-[15px] font-bold text-white disabled:opacity-60"
            >
              {retrying ? t('제출 중') : t('다시 제출')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
