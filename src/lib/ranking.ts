import type { PeriodType } from '../api/types'
import { weekdayLabel } from './schedule'
import { t } from './i18n'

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
  return `${monday.getMonth() + 1}/${monday.getDate()} (${weekdayLabel(monday)}) ~ ${sunday.getMonth() + 1}/${sunday.getDate()} (${weekdayLabel(sunday)})`
}

export function todayLabel(now: Date) {
  return `${now.getMonth() + 1}/${now.getDate()} (${weekdayLabel(now)})`
}

/** 랭킹·홈·일요일 화면에서 점수를 항상 `98.50점` 형식으로 보여줘요. */
export function formatScore(score: number) {
  return t('{score}점', { score: score.toFixed(2) })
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
  return t('{month}월 {date}일 (일) 0시', { month: target.getMonth() + 1, date: target.getDate() })
}

export function rankChangeLabel(rankChange: number | null | undefined) {
  if (rankChange === undefined) return { text: '-', tone: 'muted' as const }
  if (rankChange === null) return { text: 'NEW', tone: 'brand' as const }
  if (rankChange > 0) return { text: `▲${rankChange}`, tone: 'up' as const }
  if (rankChange < 0) return { text: `▼${Math.abs(rankChange)}`, tone: 'down' as const }
  return { text: '-', tone: 'muted' as const }
}
