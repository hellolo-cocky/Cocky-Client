import clsx from 'clsx'
import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  suffix?: ReactNode
  fieldClassName?: string
}

export default function TextField({ label, error, suffix, className, fieldClassName, ...props }: TextFieldProps) {
  const id = useId()

  return (
    <div className={fieldClassName}>
      <label htmlFor={id} className="block text-[14px] font-semibold text-ink">
        {label}
      </label>
      <div className="mt-[12px] flex items-center gap-[12px]">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          className={clsx(
            'h-[48px] w-full rounded-control px-[16px] text-[15px] text-ink outline-none placeholder:text-subtle',
            error ? 'border border-danger bg-surface' : 'bg-pill',
            className,
          )}
          {...props}
        />
        {suffix}
      </div>
      {error && <p className="mt-[8px] text-[13px] text-danger">{error}</p>}
    </div>
  )
}
