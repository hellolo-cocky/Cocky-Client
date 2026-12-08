import type { PeriodType } from '../api/types'

export const periodLabels: Record<PeriodType, string> = {
  TWO_DAY: '2일',
  WEEKLY: '주간',
  MONTHLY: '월간',
}

export function initials(name: string) {
  return name.trim().slice(-2) || '??'
}

export function weekRangeLabel(now: Date) {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7))
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6)
  return `${monday.getMonth() + 1}/${monday.getDate()} (월) ~ ${sunday.getMonth() + 1}/${sunday.getDate()} (일)`
}

export function twoDayRangeLabel(now: Date) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  return `${start.getMonth() + 1}/${start.getDate()} ~ ${now.getMonth() + 1}/${now.getDate()}`
}

/** 월간 랭킹은 그 달 네 번째 일요일 0시에 공개돼요. */
export function monthlyRevealAt(now: Date) {
  const first = new Date(now.getFullYear(), now.getMonth(), 1)
  const firstSundayDate = 1 + ((7 - first.getDay()) % 7)
  return new Date(now.getFullYear(), now.getMonth(), firstSundayDate + 21)
}

export function daysUntil(target: Date, now: Date) {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.round((target.getTime() - startOfToday.getTime()) / 86_400_000))
}

export function monthlyRevealLabel(target: Date) {
  return `${target.getMonth() + 1}월 ${target.getDate()}일 (일) 0시`
}

export function rankChangeLabel(rankChange: number | null | undefined) {
  if (rankChange === undefined) return { text: '-', tone: 'muted' as const }
  if (rankChange === null) return { text: 'NEW', tone: 'brand' as const }
  if (rankChange > 0) return { text: `▲${rankChange}`, tone: 'up' as const }
  if (rankChange < 0) return { text: `▼${Math.abs(rankChange)}`, tone: 'down' as const }
  return { text: '-', tone: 'muted' as const }
}
