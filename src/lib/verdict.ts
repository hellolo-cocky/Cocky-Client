import { t, type Message } from './i18n'
import type { Verdict } from '../api/types'

const labels: Record<Verdict, Message> = {
  AC: '맞았어요',
  WA: '틀렸어요',
  TLE: '시간 초과',
  RE: '런타임 에러',
  CE: '컴파일 에러',
  PENDING: '채점 중',
}

export function verdictLabel(verdict: Verdict) {
  return labels[verdict] ? t(labels[verdict]) : verdict
}
