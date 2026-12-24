import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

type HomeSectionProps = {
  title: string
  description?: ReactNode
  link?: { label: string; to: string }
  children: ReactNode
}

export default function HomeSection({ title, description, link, children }: HomeSectionProps) {
  return (
    <section className="flex w-full flex-col items-stretch gap-[20px] xl:flex-row xl:items-start xl:gap-0">
      <div className="xl:w-[424px] xl:shrink-0">
        <h2 className="text-[26px] font-bold tracking-[-1.08px] text-ink sm:text-[30px] xl:text-[36px]">{title}</h2>
        {description && <p className="mt-[12px] text-[14px] leading-[1.6] text-muted sm:text-[15px] xl:mt-[22px]">{description}</p>}
        {link && (
          <Link to={link.to} className="mt-[12px] inline-block text-[15px] font-semibold text-brand">
            {link.label}&nbsp;&nbsp;→
          </Link>
        )}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </section>
  )
}
