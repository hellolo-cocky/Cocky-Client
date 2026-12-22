const DAY_MS = 24 * 60 * 60 * 1000

// 로컬 날짜를 UTC 자정 기준 일수로 바꿔서 요일(getUTCDay)이 시간대와 무관하게 맞도록 한다.
function dayNumber(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS
}

function toDayNumber(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : dayNumber(date)
}

const isSunday = (day: number) => new Date(day * DAY_MS).getUTCDay() === 0

export function countStreakDays(submittedAtList: string[], today = new Date()) {
  const days = new Set<number>()
  for (const value of submittedAtList) {
    const day = toDayNumber(value)
    if (day !== null) days.add(day)
  }

  const todayNumber = dayNumber(today)
  let cursor = days.has(todayNumber) ? todayNumber : todayNumber - 1
  let streak = 0
  while (true) {
    if (days.has(cursor)) streak += 1
    else if (!isSunday(cursor)) break // 일요일은 제출이 없어도 끊기지 않고 세지도 않는다
    cursor -= 1
  }
  return streak
}
