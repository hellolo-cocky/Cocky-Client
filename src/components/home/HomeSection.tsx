import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

type HomeSectionProps = {
  title: string
  description: ReactNode
  link?: { label: string; to: string }
  children: ReactNode
}

export default function HomeSection({ title, description, link, children }: HomeSectionProps) {
  return (
    <section className="flex w-full items-start">
      <div className="w-[424px] shrink-0">
        <h2 className="text-[36px] font-bold tracking-[-1.08px] text-ink">{title}</h2>
        <p className="mt-[22px] text-[15px] leading-[1.6] text-muted">{description}</p>
        {link && (
          <Link to={link.to} className="mt-[16px] inline-block text-[15px] font-semibold text-brand">
            {link.label}&nbsp;&nbsp;→
          </Link>
        )}
      </div>
      <div className="w-[896px] shrink-0">{children}</div>
    </section>
  )
}
