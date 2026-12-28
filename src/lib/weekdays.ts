import type { Message } from './i18n'

const labels: Message[] = ['월', '화', '수', '목', '금', '토', '일']

function startOfWeek(today: Date) {
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const weekday = (base.getDay() + 6) % 7
  base.setDate(base.getDate() - weekday)
  return base
}

export function weekdayCounts(submittedAtList: string[], today = new Date()) {
  const counts = labels.map((label) => ({ label, count: 0 }))
  const monday = startOfWeek(today)
  const nextMonday = new Date(monday)
  nextMonday.setDate(monday.getDate() + 7)

  for (const value of submittedAtList) {
    const date = new Date(value)
    if (Number.isNaN(date.getTime()) || date < monday || date >= nextMonday) continue
    counts[(date.getDay() + 6) % 7].count += 1
  }

  return counts
}
