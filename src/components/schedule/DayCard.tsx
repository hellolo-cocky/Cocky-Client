import clsx from 'clsx'
import Skeleton from '../ui/Skeleton'
import { formatMonthDay, type DayStatus, type ScheduleDay } from '../../lib/schedule'
import { t, type Message } from '../../lib/i18n'

const statusLabel: Record<DayStatus, Message> = {
  running: '진행 중',
  closed: '마감',
  upcoming: '예정',
  readonly: '열람',
}

const statusClass: Record<DayStatus, string> = {
  running: 'bg-brand-soft text-brand',
  closed: 'bg-pill text-muted',
  upcoming: 'bg-pill text-muted',
  readonly: 'bg-success-soft text-success',
}

const kindIcon = { open: '↑', close: '■', rest: '◎' } as const

type DayCardProps = {
  day: ScheduleDay
  failed?: boolean
  /** 그날 맞힌 문제 수. 불러오는 중이면 undefined, 불러오지 못했으면 null */
  solvedCount: number | null | undefined
}

export default function DayCard({ day, failed, solvedCount }: DayCardProps) {
  // 예정인 날과 문제가 안 나온 날은 푼 문제가 있을 수 없어서 비워 둔다.
  const showSolved = day.status !== 'upcoming' && !(failed && day.isToday)

  return (
    <article
      className={clsx(
        'h-[220px] rounded-card bg-surface px-[20px] py-[20px] shadow-card',
        day.isToday && !failed && 'border-2 border-brand',
        day.isToday && failed && 'border-2 border-danger',
      )}
    >
      <h3 className="text-[15px] leading-[17px] font-bold text-ink">{t(day.name)}</h3>
      <p className="mt-[5px] text-[13px] leading-[16px] text-subtle">{formatMonthDay(day.date)}</p>

      <span
        className={clsx(
          'mt-[24px] flex size-[36px] items-center justify-center rounded-full text-[15px]',
          day.kind === 'rest' ? 'bg-success-soft text-success' : 'bg-brand-soft text-brand',
        )}
        aria-hidden="true"
      >
        {kindIcon[day.kind]}
      </span>

      <div className="mt-[14px] h-[18px] text-[15px] leading-[18px] font-bold text-ink">
        {day.kind === 'rest' ? t('문제 없음') : showSolved && (solvedCount === undefined ? <Skeleton className="h-full w-[72px]" /> : solvedCount === null ? '—' : t('{count}문제 해결', { count: solvedCount }))}
      </div>

      <span className={clsx('mt-[14px] inline-flex rounded-full px-[10px] py-[4px] text-[12px] leading-[15px] font-bold', failed && day.isToday ? 'bg-danger-soft text-danger' : statusClass[day.status])}>
        {failed && day.isToday ? t('생성 실패') : t(statusLabel[day.status])}
      </span>
    </article>
  )
}
