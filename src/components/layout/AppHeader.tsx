import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { learningApi } from '../../api/services'
import { departmentLabel } from '../../lib/department'

const navItems = [
  { to: '/', label: '문제', matches: ['/', '/problems'] },
  { to: '/schedule', label: '학습', matches: ['/schedule'] },
  { to: '/ranking', label: '랭킹', matches: ['/ranking'] },
  { to: '/retrospect', label: '회고', matches: ['/retrospect'] },
]

function isNavActive(matches: string[], pathname: string) {
  return matches.some((match) => (match === '/' ? pathname === '/' : pathname === match || pathname.startsWith(`${match}/`)))
}

export default function AppHeader() {
  const { user, loading, unavailable, refresh, updateUser, signOut } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const [anonSaving, setAnonSaving] = useState(false)
  const [anonError, setAnonError] = useState(false)

  const setAnonymousDefault = async (next: boolean) => {
    setAnonSaving(true)
    setAnonError(false)
    try {
      const res = await learningApi.setAnonymous(next)
      updateUser({ isAnonymousDefault: res.anonymousDefault, anonymousNickname: res.anonymousNickname })
    } catch {
      setAnonError(true)
    } finally {
      setAnonSaving(false)
    }
  }

  useEffect(() => {
    if (!menuOpen) return
    const onClickOutside = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [menuOpen])

  return (
    <header className="sticky top-0 z-50 h-[56px] w-full border-b border-line bg-white/80 backdrop-blur-xl lg:h-[64px]">
      <div className="relative mx-auto flex h-full max-w-[1280px] items-center gap-[8px] sm:gap-[16px] px-[16px] sm:px-[24px] lg:px-[32px]">
        <Link to="/" className="flex shrink-0 items-center gap-[8px]" aria-label="Cocky 홈">
          <img src="/images/cocky-logo.webp" alt="" className="size-[28px] rounded-[8px] object-cover lg:size-[32px]" />
          <span className="text-[18px] font-bold text-ink">Cocky</span>
        </Link>

        <nav className="flex items-center sm:ml-[32px] sm:gap-[4px] lg:ml-[48px]" aria-label="주요 메뉴">
          {navItems.map((item) => {
            const isActive = isNavActive(item.matches, pathname)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={clsx(
                  'rounded-[8px] px-[6px] py-[7px] text-[14px] font-medium whitespace-nowrap transition-colors sm:px-[14px]',
                  isActive ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-pill hover:text-ink',
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="relative ml-auto shrink-0" ref={menuRef}>
          {loading ? (
              <div className="size-[36px] animate-pulse rounded-full bg-line" />
            ) : user ? (
            <>
              <button
                type="button"
                className="flex size-[36px] items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white transition-shadow hover:ring-2 hover:ring-brand/30"
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                {user.name.slice(-2)}
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-[44px] w-[220px] rounded-[12px] border border-line bg-white p-[6px] shadow-lg" role="menu">
                  <div className="px-[12px] py-[8px]">
                    <p className="text-[13px] font-semibold text-ink">{user.name}</p>
                    <p className="mt-[2px] text-[12px] text-muted">
                      {user.grade}학년 {user.classNo}반 · {departmentLabel(user.department)}
                    </p>
                  </div>
                  <div className="my-[4px] h-px bg-line" />
                  <label className="flex cursor-pointer items-center justify-between gap-[8px] px-[12px] py-[8px] text-[13px] font-medium text-ink">
                    랭킹에서 익명으로 보이기
                    <input
                      type="checkbox"
                      role="switch"
                      className="size-[16px] shrink-0 accent-brand"
                      checked={user.isAnonymousDefault}
                      disabled={anonSaving}
                      onChange={(e) => void setAnonymousDefault(e.target.checked)}
                    />
                  </label>
                  {anonSaving && !user.isAnonymousDefault && <p className="px-[12px] pb-[6px] text-[12px] text-muted">닉네임을 만드는 중이에요…</p>}
                  {!anonSaving && user.isAnonymousDefault && user.anonymousNickname && (
                    <p className="px-[12px] pb-[6px] text-[12px] text-muted">익명 닉네임: {user.anonymousNickname}</p>
                  )}
                  {anonError && <p className="px-[12px] pb-[6px] text-[12px] text-danger">변경하지 못했어요</p>}
                  <div className="my-[4px] h-px bg-line" />
                  <button
                    type="button"
                    role="menuitem"
                    className="w-full rounded-[8px] px-[12px] py-[8px] text-left text-[13px] font-medium text-ink hover:bg-pill"
                    onClick={async () => {
                      setMenuOpen(false)
                      await signOut()
                      navigate('/login')
                    }}
                  >
                    로그아웃
                  </button>
                </div>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => (unavailable ? void refresh() : navigate('/login'))}
              className="h-[34px] rounded-[8px] bg-brand px-[10px] text-[13px] font-semibold whitespace-nowrap text-white sm:px-[16px] transition-colors hover:bg-brand/90"
            >
              {unavailable ? '다시 시도' : '로그인'}
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
