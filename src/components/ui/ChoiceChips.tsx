import clsx from 'clsx'

type ChoiceChipsProps<T extends string> = {
  label: string
  options: readonly T[]
  value: T | null
  onChange: (value: T) => void
}

export default function ChoiceChips<T extends string>({ label, options, value, onChange }: ChoiceChipsProps<T>) {
  return (
    <div>
      <p className="text-[14px] font-semibold text-ink">{label}</p>
      <div className="mt-[12px] flex gap-[10px]" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => onChange(option)}
            className={clsx(
              'rounded-chip px-[16px] py-[8px] text-[13px] font-semibold',
              option === value ? 'border border-brand bg-brand-soft text-brand' : 'border border-line bg-surface text-ink',
            )}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}
