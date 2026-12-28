import clsx from 'clsx'
import Skeleton from '../ui/Skeleton'
import { formatScore, initials } from '../../lib/ranking'
import { t } from '../../lib/i18n'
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

function PodiumCard({ entry, place, loading, empty }: { entry: RankingEntry | undefined; place: number; loading: boolean; empty: string }) {
  // 동점이면 자리와 순위가 다를 수 있어서 숫자와 색은 실제 순위를 따른다.
  const rank = entry?.rank ?? place

  return (
    <article className={clsx('flex flex-col items-center rounded-card bg-surface px-[8px] pt-[20px] sm:px-[24px] shadow-card', place === 1 ? 'h-[196px]' : 'h-[172px]')}>
      <span className={clsx('flex size-[32px] items-center justify-center rounded-full text-[13px] font-bold', badgeClass[rank])}>{rank}</span>
      <span className={clsx('mt-[12px] flex size-[56px] items-center justify-center rounded-full text-[15px] font-bold', avatarClass[rank])}>
        {entry ? initials(entry.nickname) : '—'}
      </span>
      {loading ? (
        <>
          <Skeleton className="mt-[10px] h-[17px] w-[70%]" />
          <Skeleton className="mt-[5px] h-[14px] w-[40%]" />
        </>
      ) : (
        <>
          <strong className="mt-[8px] max-w-full truncate text-[13px] leading-[19px] font-bold text-ink sm:text-[17px]">{entry?.nickname ?? empty}</strong>
          <span className="mt-[3px] text-[14px] leading-[17px] text-muted">{entry ? formatScore(entry.score) : '—'}</span>
        </>
      )}
    </article>
  )
}

export default function Podium({ entries, failed = false }: { entries: RankingEntry[] | null; failed?: boolean }) {
  const [first, second, third] = entries ?? []

  return (
    <div className="grid grid-cols-3 items-end gap-[8px] sm:gap-[16px]">
      <PodiumCard entry={second} place={2} loading={entries === null && !failed} empty={entries === null ? '—' : t('아직 없어요')} />
      <PodiumCard entry={first} place={1} loading={entries === null && !failed} empty={entries === null ? '—' : t('아직 없어요')} />
      <PodiumCard entry={third} place={3} loading={entries === null && !failed} empty={entries === null ? '—' : t('아직 없어요')} />
    </div>
  )
}
