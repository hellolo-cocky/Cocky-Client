import clsx from 'clsx'
import { formatMonthDay, type DayStatus, type ScheduleDay } from '../../lib/schedule'

const statusLabel: Record<DayStatus, string> = {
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

const kindLabel = { open: '0시 공개 · 당일 마감', close: '24시 마감', rest: '문제 없음' } as const
const kindIcon = { open: '↑', close: '■', rest: '◎' } as const

export default function DayCard({ day, failed }: { day: ScheduleDay; failed?: boolean }) {
  return (
    <article
      className={clsx(
        'h-[220px] rounded-card bg-surface px-[20px] py-[20px] shadow-card',
        day.isToday && !failed && 'border-2 border-brand',
        day.isToday && failed && 'border-2 border-danger',
      )}
    >
      <h3 className="text-[15px] leading-[17px] font-bold text-ink">{day.name}</h3>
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

      <p className="mt-[14px] text-[15px] leading-[18px] font-bold break-keep text-ink">{kindLabel[day.kind]}</p>

      <span className={clsx('mt-[14px] inline-flex rounded-full px-[10px] py-[4px] text-[12px] leading-[15px] font-bold', failed && day.isToday ? 'bg-danger-soft text-danger' : statusClass[day.status])}>
        {failed && day.isToday ? '생성 실패' : statusLabel[day.status]}
      </span>
    </article>
  )
}
