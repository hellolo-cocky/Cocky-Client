import clsx from 'clsx'
import { t, type Message } from '../../lib/i18n'

export type TabItem<T extends string> = { value: T; label: Message }

type TabsProps<T extends string> = {
  items: readonly TabItem<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

export default function Tabs<T extends string>({ items, value, onChange, className }: TabsProps<T>) {
  return (
    <div className={clsx('inline-grid max-w-full grid-flow-col auto-cols-fr items-center gap-[4px] overflow-x-auto rounded-control bg-surface p-[4px] shadow-card [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden', className)} role="tablist">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={item.value === value}
          onClick={() => onChange(item.value)}
          className={clsx(
            'rounded-chip px-[18px] py-[9px] text-[14px] leading-[17px] font-bold whitespace-nowrap',
            item.value === value ? 'bg-ink text-white' : 'text-muted',
          )}
        >
          {t(item.label)}
        </button>
      ))}
    </div>
  )
}
