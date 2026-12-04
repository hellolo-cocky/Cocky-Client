export function relativeTime(value: string, now: Date) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  const diff = now.getTime() - date.getTime()
  if (diff < 60_000) return '방금 전'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}분 전`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}시간 전`
  if (diff < 172_800_000) return '어제'
  if (diff < 604_800_000) return `${Math.floor(diff / 86_400_000)}일 전`
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}
