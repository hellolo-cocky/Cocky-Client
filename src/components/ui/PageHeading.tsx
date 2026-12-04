import type { ReactNode } from 'react'

export default function PageHeading({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-[24px]">
      <div>
        <h1 className="text-[32px] font-bold text-ink">{title}</h1>
        {description && <p className="mt-[18px] text-[15px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-[12px] pt-[12px]">{actions}</div>}
    </div>
  )
}
