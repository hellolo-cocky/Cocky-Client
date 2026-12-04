import clsx from 'clsx'
import { initials } from '../../lib/ranking'
import type { RankingEntry } from '../../api/types'

const badgeClass: Record<number, string> = {
  1: 'bg-gold text-white',
  2: 'bg-line-strong text-white',
  3: 'bg-bronze text-white',
}

const avatarClass: Record<number, string> = {
  1: 'bg-gold text-white',
  2: 'bg-line-strong text-white',
  3: 'bg-bronze text-white',
}

function PodiumCard({ entry, place }: { entry: RankingEntry | undefined; place: number }) {
  return (
    <article className={clsx('flex flex-col items-center rounded-card bg-surface px-[24px] shadow-card', place === 1 ? 'py-[30px]' : 'py-[42px]')}>
      <span className={clsx('flex size-[26px] items-center justify-center rounded-full text-[13px] font-bold', badgeClass[place])}>{place}</span>
      <span className={clsx('mt-[14px] flex items-center justify-center rounded-full text-[15px] font-bold', place === 1 ? 'size-[54px]' : 'size-[48px]', avatarClass[place])}>
        {entry ? initials(entry.nickname) : '—'}
      </span>
      <strong className="mt-[14px] text-[17px] font-bold text-ink">{entry?.nickname ?? '아직 없어요'}</strong>
      <span className="mt-[6px] text-[14px] text-muted">{entry ? `${entry.score}점` : '—'}</span>
    </article>
  )
}

export default function Podium({ entries }: { entries: RankingEntry[] }) {
  const byRank = (rank: number) => entries.find((entry) => entry.rank === rank)

  return (
    <div className="grid grid-cols-3 items-center gap-[14px]">
      <PodiumCard entry={byRank(2)} place={2} />
      <PodiumCard entry={byRank(1)} place={1} />
      <PodiumCard entry={byRank(3)} place={3} />
    </div>
  )
}
