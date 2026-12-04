const DAY_MS = 24 * 60 * 60 * 1000

function toDayNumber(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return Math.floor(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / DAY_MS)
}

export function countStreakDays(submittedAtList: string[], today = new Date()) {
  const days = new Set<number>()
  for (const value of submittedAtList) {
    const day = toDayNumber(value)
    if (day !== null) days.add(day)
  }
  if (days.size === 0) return 0

  const todayNumber = Math.floor(new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() / DAY_MS)
  let cursor = days.has(todayNumber) ? todayNumber : todayNumber - 1
  if (!days.has(cursor)) return 0

  let streak = 0
  while (days.has(cursor)) {
    streak += 1
    cursor -= 1
  }
  return streak
}
