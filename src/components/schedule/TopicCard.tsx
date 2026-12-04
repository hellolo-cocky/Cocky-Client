import clsx from 'clsx'

type TopicCardProps = {
  order: number
  topic: string | null
  range: string
  current: boolean
}

export default function TopicCard({ order, topic, range, current }: TopicCardProps) {
  return (
    <article className={clsx('h-[186px] rounded-card px-[24px] py-[22px]', current ? 'bg-brand' : 'bg-surface shadow-card')}>
      <div className="flex items-start">
        <span className={clsx('text-[13px] font-semibold', current ? 'text-white/80' : 'text-subtle')}>{order}주차</span>
        {current && <span className="ml-auto rounded-full bg-white px-[10px] py-[3px] text-[11px] font-bold text-brand">NOW</span>}
      </div>

      <h3 className={clsx('mt-[22px] text-[20px] font-bold', current ? 'text-white' : topic ? 'text-ink' : 'text-subtle')}>{topic ?? '준비 중'}</h3>

      <p className={clsx('mt-[36px] text-[13px]', current ? 'text-white/80' : 'text-subtle')}>{range}</p>
    </article>
  )
}
