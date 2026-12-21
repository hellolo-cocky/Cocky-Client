import clsx from 'clsx'

type TopicCardProps = {
  order: number
  topic: string | null
  range: string
  current: boolean
}

export default function TopicCard({ order, topic, range, current }: TopicCardProps) {
  return (
    <article className={clsx('flex h-[220px] flex-col rounded-card px-[28px] pt-[28px] pb-[34px]', current ? 'bg-brand' : 'bg-surface shadow-card')}>
      <div className="flex items-start">
        <span className={clsx('text-[13px] leading-[17px] font-semibold', current ? 'text-white/80' : 'text-subtle')}>{order}주차</span>
        {current && <span className="-mt-[4px] ml-auto rounded-full bg-white px-[10px] py-[4px] text-[12px] leading-[15px] font-bold text-brand">NOW</span>}
      </div>

      <h3 className={clsx('mt-[25px] line-clamp-2 text-[20px] leading-[27px] font-bold', current ? 'text-white' : topic ? 'text-ink' : 'text-subtle')}>{topic ?? '준비 중'}</h3>

      <p className={clsx('mt-auto text-[13px] leading-[16px]', current ? 'text-white/80' : 'text-subtle')}>{range}</p>
    </article>
  )
}
