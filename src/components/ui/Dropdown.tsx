import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'

export type DropdownOption<T extends string> = { value: T; label: string }

type DropdownProps<T extends string> = {
  label: string
  value: T
  options: readonly DropdownOption<T>[]
  onChange: (value: T) => void
  className?: string
}

export default function Dropdown<T extends string>({ label, value, options, onChange, className }: DropdownProps<T>) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOnOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const selected = options.find((option) => option.value === value)

  return (
    <div ref={rootRef} className={clsx('relative', className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex items-center gap-[6px] rounded-full bg-pill px-[16px] py-[7px] text-[13px] leading-[16px] font-bold text-ink"
      >
        <span className="sr-only">{label}</span>
        <span className="whitespace-nowrap">{selected?.label ?? label}</span>
        <span aria-hidden="true" className={clsx('text-[10px] transition-transform duration-150', open && 'rotate-180')}>
          ▾
        </span>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="absolute top-[calc(100%+6px)] right-0 z-20 min-w-full overflow-hidden rounded-control border border-line bg-surface py-[4px] shadow-card"
        >
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
                className={clsx(
                  'block w-full px-[16px] py-[8px] text-left text-[13px] leading-[16px] font-bold whitespace-nowrap',
                  option.value === value ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-pill',
                )}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
