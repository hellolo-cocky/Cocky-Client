import type { ReactNode } from 'react'

export default function PageHeading({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-[16px] sm:flex-row sm:items-start sm:justify-between sm:gap-[24px]">
      <div>
        <h1 className="text-[24px] leading-[30px] font-bold text-ink sm:text-[32px] sm:leading-[39px]">{title}</h1>
        {description && <p className="mt-[8px] text-[14px] leading-[18px] text-muted sm:mt-[11px] sm:text-[15px]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-[12px] sm:pt-[12px]">{actions}</div>}
    </div>
  )
}
