import { locale } from './i18n'

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString(locale())
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString(locale())
}

function pad(value: number, length = 2) {
  return String(value).padStart(length, '0')
}

/** 서버가 ISO-8601 offset 형식을 요구해서 로컬 시간대 기준으로 맞춰요. */
export function toIsoOffset(date: Date) {
  const offsetMinutes = -date.getTimezoneOffset()
  const sign = offsetMinutes < 0 ? '-' : '+'
  const absolute = Math.abs(offsetMinutes)
  const local = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  return `${local}${sign}${pad(Math.floor(absolute / 60))}:${pad(absolute % 60)}`
}
