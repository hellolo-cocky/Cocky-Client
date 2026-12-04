export type InfoStripItem = { title: string; description: string }

export default function HomeInfoStrip({ items }: { items: InfoStripItem[] }) {
  return (
    <div className="flex h-[92px] w-full items-center rounded-[16px] bg-surface shadow-[0px_4px_16px_0px_rgba(15,23,41,0.06)]">
      {items.map((item, index) => (
        <div key={item.title} className="flex flex-1 items-center gap-[14px] pl-[36px]">
          {index > 0 && <span className="h-[40px] w-px shrink-0 bg-[#e5e8ed]" aria-hidden="true" />}
          <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-brand-soft text-[15px] font-bold text-brand" aria-hidden="true">
            {index + 1}
          </span>
          <span>
            <strong className="block text-[16px] font-bold text-ink">{item.title}</strong>
            <span className="text-[13px] text-muted">{item.description}</span>
          </span>
        </div>
      ))}
    </div>
  )
}
