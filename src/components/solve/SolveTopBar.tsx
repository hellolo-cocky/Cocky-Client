import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LevelPill from '../ui/LevelPill'
import { closeTime } from '../../lib/closeTime'
import { judgeLanguages } from '../../lib/judge'
import type { ProblemLevel } from '../../lib/problem'
import { t } from '../../lib/i18n'
import type { Language } from '../../api/types'

type SolveTopBarProps = {
  problemId: number
  title: string
  level: ProblemLevel
  deadline: string | null
  closed: boolean
  language: Language
}

function remainText(closeAt: string, now: number) {
  const left = closeTime(closeAt) - now
  if (Number.isNaN(left) || left <= 0) return t('마감되었어요')
  const days = Math.floor(left / 86_400_000)
  const hours = Math.floor((left % 86_400_000) / 3_600_000)
  const minutes = Math.floor((left % 3_600_000) / 60_000)
  const seconds = Math.floor((left % 60_000) / 1000)
  const clock = [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':')
  return days > 0 ? t('마감까지 {days}일 {clock}', { days, clock }) : t('마감까지 {clock}', { clock })
}

export default function SolveTopBar({ problemId, title, level, deadline, closed, language }: SolveTopBarProps) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!deadline) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [deadline])

  const current = judgeLanguages.find((item) => item.value === language) ?? judgeLanguages[0]

  return (
    <div className="flex w-full shrink-0 flex-col gap-[10px] border-b border-line bg-surface px-[16px] py-[10px] sm:h-[62px] sm:flex-row sm:items-center sm:gap-[16px] sm:px-[28px] sm:py-0">
      <div className="flex min-w-0 items-center sm:flex-1">
        <Link to={`/problems/${problemId}`} className="shrink-0 text-[18px] text-muted" aria-label={t('문제 상세로 돌아가기')}>
          ‹
        </Link>
        <LevelPill level={level} className="ml-[18px] shrink-0" />
        <h1 className="ml-[14px] min-w-0 flex-1 truncate text-[17px] font-bold text-ink">
          {t('{id}번 {title}', { id: problemId, title })}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-[12px]">
        {(closed || deadline) && (
          <span className="shrink-0 rounded-full bg-[#fdf3dd] px-[14px] py-[6px] text-[13px] font-bold whitespace-nowrap text-[#a07a1d] tabular-nums">
            {closed || !deadline ? t('마감된 문제예요') : remainText(deadline, now)}
          </span>
        )}

        <span className="ml-auto flex h-[34px] shrink-0 items-center rounded-full border border-line-strong px-[14px] sm:h-[40px] sm:px-[18px]">
          <span className="text-[14px] font-bold whitespace-nowrap text-ink">{current.label}</span>
        </span>
      </div>
    </div>
  )
}
