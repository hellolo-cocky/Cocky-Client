import type { SubmissionSummary } from '../api/types'

export const WEEKLY_GOAL = 20

export const weekdayNames = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일']

export type DayKind = 'open' | 'close' | 'rest'
export type DayStatus = 'running' | 'closed' | 'upcoming' | 'readonly'

export type ScheduleDay = {
  date: Date
  name: string
  kind: DayKind
  status: DayStatus
  isToday: boolean
}

export function startOfWeek(base: Date) {
  const date = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  const offset = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - offset)
  return date
}

/** 접속한 기기의 시간대와 상관없이 한국이 일요일인지 */
export function isSundayInKorea() {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', weekday: 'short' }).format(new Date()) === 'Sun'
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** 그날 맞힌 문제 수. 같은 문제를 여러 번 맞혀도 한 번만 센다. */
export function countSolvedOn(date: Date, submissions: SubmissionSummary[]) {
  const solved = submissions.filter((item) => item.verdict === 'AC' && sameDay(new Date(item.submittedAt), date))
  return new Set(solved.map((item) => item.problemId)).size
}

function kindOf(index: number): DayKind {
  if (index <= 5) return 'open'
  return 'rest'
}

export function buildWeek(now: Date): ScheduleDay[] {
  const monday = startOfWeek(now)
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index)
    const kind = kindOf(index)
    const isToday = sameDay(date, now)
    const past = date.getTime() < new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()

    let status: DayStatus
    if (kind === 'rest') status = 'readonly'
    else if (past) status = 'closed'
    else if (isToday) status = 'running'
    else status = 'upcoming'

    return { date, name: weekdayNames[index], kind, status, isToday }
  })
}

export function formatMonthDay(date: Date) {
  return `${date.getMonth() + 1}/${date.getDate()}`
}

export function formatRange(start: Date, end: Date) {
  return `${formatMonthDay(start)} ~ ${formatMonthDay(end)}`
}

export function formatRoundMoment(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const weekday = ['일', '월', '화', '수', '목', '금', '토'][date.getDay()]
  const minutes = date.getMinutes()
  return `${date.getMonth() + 1}월 ${date.getDate()}일 (${weekday}) ${date.getHours()}시${minutes > 0 ? ` ${minutes}분` : ''}`
}
