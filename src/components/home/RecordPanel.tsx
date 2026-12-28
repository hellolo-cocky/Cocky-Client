import type { ReactNode } from 'react'
import Skeleton from '../ui/Skeleton'
import { t } from '../../lib/i18n'

export type RatioSegment = { label: string; value: number; color: string }

/** null인 값은 아직 불러오는 중이에요. */
type RecordPanelProps = {
  name: string
  affiliation: string
  rankLabel: string | null
  weeklySolved: number | null
  progressPercent: number | null
  streakDays: number | null
  difficulty: RatioSegment[] | null
  languages: RatioSegment[] | null
}

function RatioBar({ title, segments }: { title: string; segments: RatioSegment[] | null }) {
  if (!segments) {
    return (
      <div>
        <p className="text-[15px] font-bold text-ink">{title}</p>
        <Skeleton className="mt-[14px] h-[12px] w-full" />
        <Skeleton className="mt-[16px] h-[20px] w-[220px]" />
      </div>
    )
  }

  const total = segments.reduce((sum, segment) => sum + segment.value, 0)

  return (
    <div>
      <p className="text-[15px] font-bold text-ink">{title}</p>
      <div className="mt-[14px] flex h-[12px] w-full overflow-hidden rounded-[6px] bg-line">
        {total > 0 &&
          segments.map((segment) => (
            <i key={segment.label} className="h-full" style={{ width: `${(segment.value / total) * 100}%`, backgroundColor: segment.color }} />
          ))}
      </div>
      <div className="mt-[16px] flex gap-[22px]">
        {segments.map((segment) => (
          <span key={segment.label} className="flex items-center gap-[6px] text-[13px]">
            <i className="size-[8px] rounded-full" style={{ backgroundColor: segment.color }} />
            <span className="font-medium text-muted">{segment.label}</span>
            <strong className="font-bold text-ink">{segment.value}</strong>
          </span>
        ))}
      </div>
    </div>
  )
}

function Tile({ label, value, unit, children }: { label: string; value: number | null; unit: string; children?: ReactNode }) {
  return (
    <div className="h-[132px] min-w-0 whitespace-nowrap sm:flex-1 rounded-card bg-surface px-[28px] pt-[28px] shadow-card">
      <p className="text-[14px] font-medium text-muted">{label}</p>
      {value === null ? (
        <Skeleton className="mt-[8px] h-[40px] w-[72px]" />
      ) : (
        <div className="mt-[8px] flex items-end gap-[8px]">
          <strong className="text-[40px] leading-[1] font-bold tracking-[-0.8px] text-ink">{value}</strong>
          <span className="pb-[4px] text-[16px] font-semibold text-muted">{unit}</span>
          {children}
        </div>
      )}
    </div>
  )
}

export default function RecordPanel({ name, affiliation, rankLabel, weeklySolved, progressPercent, streakDays, difficulty, languages }: RecordPanelProps) {
  return (
    <div className="flex w-full flex-col gap-[16px]">
      <div className="flex h-[112px] w-full items-center rounded-card bg-surface px-[28px] shadow-card">
        <span className="size-[64px] shrink-0 rounded-full bg-[#535a6c]" aria-hidden="true" />
        <span className="ml-[20px]">
          <strong className="block text-[20px] font-bold text-ink">{name}</strong>
          <span className="text-[14px] text-muted">{affiliation}</span>
        </span>
        {rankLabel === null ? <Skeleton className="ml-auto h-[34px] w-[84px]" /> : <span className="ml-auto rounded-full bg-brand-soft px-[14px] py-[7px] text-[13px] font-bold text-brand">{rankLabel}</span>}
      </div>

      <div className="flex flex-col gap-[16px] sm:flex-row">
        <Tile label={t('이번 주 푼 문제')} value={weeklySolved} unit={t('문제|단위')} />
        <Tile label={t('진행률')} value={progressPercent} unit="%">
          <span className="mb-[6px] ml-[32px] block h-[8px] w-[120px] overflow-hidden rounded-[4px] bg-line">
            <i className="block h-full rounded-[4px] bg-brand" style={{ width: `${Math.min(100, Math.max(0, progressPercent ?? 0))}%` }} />
          </span>
        </Tile>
        <Tile label={t('연속 풀이')} value={streakDays} unit={t('일째')} />
      </div>

      <div className="flex w-full flex-col gap-[32px] rounded-card bg-surface px-[28px] py-[28px] shadow-card">
        <RatioBar title={t('난이도')} segments={difficulty} />
        <RatioBar title={t('언어')} segments={languages} />
      </div>
    </div>
  )
}
