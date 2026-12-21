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
    <div className="relative w-full overflow-hidden rounded-card xl:h-[400px]" style={{ backgroundImage: gradient }}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img src={smallGlow} alt="" className="absolute top-[100px] left-[960px] size-[540px] max-w-none" />
        <img src={largeGlow} alt="" className="absolute left-[700px] top-[-240px] size-[660px] max-w-none" />
      </div>

      <div className="relative px-[24px] pt-[32px] pb-[64px] sm:px-[40px] sm:pt-[44px] xl:h-full xl:px-[64px] xl:pt-[64px] xl:pb-0">
        <span className="inline-flex rounded-full border-[1.5px] border-white px-[14px] py-[6px] text-[13px] font-semibold text-white sm:px-[16px] sm:py-[7px] sm:text-[14px]">{tag}</span>

        <h2 className="mt-[13px] text-[28px] xl:mt-[10px] leading-[1.22] font-extrabold text-white sm:text-[36px] xl:text-[46px]">
          {title}
          <br />
          <span className={accentClass}>{accentTitle}</span>
        </h2>

        <p className="mt-[16px] text-[14px] leading-[1.55] text-white opacity-85 sm:text-[15px] xl:mt-[22px] xl:text-[16px]">{description}</p>

        <Link to={cta.to} className="mt-[20px] inline-flex items-center gap-[8px] rounded-full bg-white py-[11px] pr-[18px] pl-[20px] font-bold text-ink sm:py-[13px] sm:pr-[20px] sm:pl-[24px]">
          <span className="text-[15px] sm:text-[16px]">{cta.label}</span>
          <span className="text-[20px]" aria-hidden="true">
            ›
          </span>
        </Link>

        <div className="hidden xl:block">{children}</div>
        {dots}
      </div>
    </div>
  )
}
