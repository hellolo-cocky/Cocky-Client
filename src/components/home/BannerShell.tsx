import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

export type BannerShellProps = {
  gradient: string
  smallGlow: string
  largeGlow: string
  tag: string
  title: string
  accentTitle: string
  accentClass: string
  description: ReactNode
  cta: { label: string; to: string }
  children: ReactNode
  dots: ReactNode
}

export default function BannerShell({ gradient, smallGlow, largeGlow, tag, title, accentTitle, accentClass, description, cta, children, dots }: BannerShellProps) {
  return (
    <div className="relative h-[400px] w-full overflow-hidden rounded-card" style={{ backgroundImage: gradient }}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img src={smallGlow} alt="" className="absolute left-[960px] top-[100px] size-[540px] max-w-none" />
        <img src={largeGlow} alt="" className="absolute left-[700px] top-[-240px] size-[660px] max-w-none" />
      </div>

      <div className="relative">
        <span className="absolute left-[64px] top-[64px] inline-flex rounded-full border-[1.5px] border-white px-[16px] py-[7px] text-[14px] font-semibold text-white">{tag}</span>

        <h2 className="absolute left-[64px] top-[112px] text-[46px] leading-[1.22] font-extrabold text-white">
          {title}
          <br />
          <span className={accentClass}>{accentTitle}</span>
        </h2>

        <p className="absolute left-[64px] top-[246px] text-[16px] leading-[1.55] text-white opacity-85">{description}</p>

        <Link to={cta.to} className="absolute left-[64px] top-[316px] inline-flex items-center gap-[8px] rounded-full bg-white py-[13px] pr-[20px] pl-[24px] font-bold text-ink">
          <span className="text-[16px]">{cta.label}</span>
          <span className="text-[20px]" aria-hidden="true">
            ›
          </span>
        </Link>

        {children}
        {dots}
      </div>
    </div>
  )
}
