import Skeleton from '../ui/Skeleton'

/** description이 null이면 아직 불러오는 중이에요. */
export type InfoStripItem = { title: string; description: string | null }

export default function HomeInfoStrip({ items }: { items: InfoStripItem[] }) {
  return (
    <div className="grid w-full grid-cols-1 gap-y-[16px] rounded-[16px] bg-surface py-[18px] shadow-[0px_4px_16px_0px_rgba(15,23,41,0.06)] sm:grid-cols-2 lg:flex lg:h-[92px] lg:items-center lg:gap-y-0 lg:py-0">
      {items.map((item, index) => (
        <div key={item.title} className="flex flex-1 items-center gap-[14px] pl-[20px] lg:pl-[36px]">
          {index > 0 && <span className="hidden h-[40px] w-px shrink-0 bg-[#e5e8ed] lg:block" aria-hidden="true" />}
          <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-brand-soft text-[15px] font-bold text-brand" aria-hidden="true">
            {index + 1}
          </span>
          <span>
            <strong className="block text-[16px] font-bold text-ink">{item.title}</strong>
            {item.description === null ? <Skeleton className="mt-[5px] h-[14px] w-[84px]" /> : <span className="text-[13px] text-muted">{item.description}</span>}
          </span>
        </div>
      ))}
    </div>
  )
}
