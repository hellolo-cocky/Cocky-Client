export default function AuthAlert({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mt-[24px] flex items-start gap-[12px] rounded-control bg-danger-soft px-[16px] py-[14px]" role="alert">
      <span className="mt-[1px] flex size-[18px] shrink-0 items-center justify-center rounded-full bg-danger text-[12px] font-bold text-white" aria-hidden="true">
        !
      </span>
      <span>
        <strong className="block text-[14px] font-bold text-danger">{title}</strong>
        {description && <span className="mt-[4px] block text-[13px] text-muted">{description}</span>}
      </span>
    </div>
  )
}
