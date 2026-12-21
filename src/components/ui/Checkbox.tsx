import clsx from 'clsx'
import { useId } from 'react'

type CheckboxProps = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
}

export default function Checkbox({ label, checked, onChange, className }: CheckboxProps) {
  const id = useId()

  return (
    <div className={clsx('flex items-center gap-[10px]', className)}>
      <input id={id} type="checkbox" className="peer sr-only" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <label
        htmlFor={id}
        className={clsx(
          'flex size-[20px] cursor-pointer items-center justify-center rounded-[6px] text-[13px] font-bold text-white peer-focus-visible:outline-3 peer-focus-visible:outline-brand/35',
          checked ? 'bg-brand' : 'border border-line-strong bg-surface',
        )}
        aria-hidden="true"
      >
        {checked && '✓'}
      </label>
      <label htmlFor={id} className="cursor-pointer text-[14px] font-medium text-ink">
        {label}
      </label>
    </div>
  )
}
