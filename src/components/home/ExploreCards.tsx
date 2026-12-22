import { Link } from 'react-router-dom'

const cards = [
  { to: '/schedule', title: '학습 로드맵 보기', description: '부족한 유형만 골라 단계별로', background: 'bg-[#e8f0ff]' },
  { to: '/ranking', title: '주간 랭킹 확인', description: '친구들과 풀이 기록 비교하기', background: 'bg-[#f0ebff]' },
]

export default function ExploreCards() {
  return (
    <div className="flex w-full flex-col gap-[16px] sm:flex-row">
      {cards.map((card) => (
        <Link key={card.to} to={card.to} className={`relative h-[120px] min-w-0 sm:flex-1 overflow-hidden rounded-card px-[28px] pt-[32px] ${card.background}`}>
          <strong className="block text-[20px] font-bold text-ink">{card.title}</strong>
          <span className="mt-[14px] block text-[14px] text-muted">{card.description}</span>
          <span className="absolute top-[40px] right-[28px] flex size-[40px] items-center justify-center rounded-full bg-surface text-[16px] font-bold text-ink" aria-hidden="true">
            →
          </span>
        </Link>
      ))}
    </div>
  )
}
