import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import LevelPill from '../ui/LevelPill'
import { judgeLanguages } from '../../lib/judge'
import type { ProblemLevel } from '../../lib/problem'
import type { Language } from '../../api/types'

type SolveTopBarProps = {
  problemId: number
  title: string
  level: ProblemLevel
  deadline: string | null
  language: Language
  onLanguageChange: (language: Language) => void
}

function remainText(closeAt: string, now: number) {
  const left = new Date(closeAt).getTime() - now
  if (Number.isNaN(left) || left <= 0) return '마감되었어요'
  const days = Math.floor(left / 86_400_000)
  const hours = Math.floor((left % 86_400_000) / 3_600_000)
  const minutes = Math.floor((left % 3_600_000) / 60_000)
  const seconds = Math.floor((left % 60_000) / 1000)
  const clock = [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':')
  return days > 0 ? `마감까지 ${days}일 ${clock}` : `마감까지 ${clock}`
}

export default function SolveTopBar({ problemId, title, level, deadline, language, onLanguageChange }: SolveTopBarProps) {
  const [now, setNow] = useState(() => Date.now())
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!deadline) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [deadline])

  useEffect(() => {
    if (!menuOpen) return
    const onClickOutside = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [menuOpen])

  const current = judgeLanguages.find((item) => item.value === language) ?? judgeLanguages[0]

  return (
    <div className="relative flex h-[62px] w-full items-center border-b border-line bg-surface px-[28px]">
      <Link to={`/problems/${problemId}`} className="text-[18px] text-muted" aria-label="문제 상세로 돌아가기">
        ‹
      </Link>
      <LevelPill level={level} className="ml-[18px]" />
      <h1 className="ml-[14px] text-[17px] font-bold text-ink">
        {problemId}번 {title}
      </h1>

      {deadline && (
        <span className="absolute left-1/2 -translate-x-1/2 rounded-full bg-[#fdf3dd] px-[14px] py-[6px] text-[13px] font-bold text-[#a07a1d]">
          {remainText(deadline, now)}
        </span>
      )}

      <div className="relative ml-auto" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-haspopup="listbox"
          aria-expanded={menuOpen}
          className="flex h-[40px] items-center gap-[10px] rounded-full border border-line-strong px-[18px]"
        >
          <span className="text-[14px] font-bold text-ink">{current.label}</span>
          <span className="text-[12px] text-subtle">Judge0 ID {current.judgeId}</span>
          <span className="text-[11px] text-subtle">▾</span>
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-[48px] w-[220px] rounded-control bg-surface p-[8px] shadow-card" role="listbox">
            <p className="px-[10px] py-[6px] text-[12px] text-subtle">지원 언어</p>
            {judgeLanguages.map((item) => (
              <button
                key={item.value}
                type="button"
                role="option"
                aria-selected={item.value === language}
                onClick={() => {
                  onLanguageChange(item.value)
                  setMenuOpen(false)
                }}
                className={clsx(
                  'flex w-full items-center rounded-chip px-[10px] py-[9px] text-[14px] font-bold',
                  item.value === language ? 'bg-brand-soft text-brand' : 'text-ink hover:bg-pill',
                )}
              >
                {item.label}
                <span className="ml-auto text-[12px] font-medium text-subtle">ID {item.judgeId}</span>
                {item.value === language && <span className="ml-[8px] text-[12px]">✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
