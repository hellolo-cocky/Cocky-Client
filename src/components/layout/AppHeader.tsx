import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'

const navItems = [
  { to: '/', label: '문제', matches: ['/', '/problems'] },
  { to: '/schedule', label: '학습', matches: ['/schedule'] },
  { to: '/ranking', label: '랭킹', matches: ['/ranking'] },
  { to: '/board', label: '게시판', matches: ['/board'] },
  { to: '/retrospect', label: '회고', matches: ['/retrospect'] },
]

function isNavActive(matches: string[], pathname: string) {
  return matches.some((match) => (match === '/' ? pathname === '/' : pathname === match || pathname.startsWith(`${match}/`)))
}

export default function AppHeader() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onClickOutside = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [menuOpen])

  return (
    <header className="sticky top-0 z-50 h-[82px] w-full border-b border-line-strong bg-surface">
      <div className="relative mx-auto flex h-full max-w-[1440px] items-center px-[60px]">
        <Link to="/" className="flex items-center gap-[9px]" aria-label="Cocky 홈">
          <img src="/assets/cocky-logo.png" alt="" className="size-[36px] rounded-[10px] object-cover" />
          <span className="text-[21px] font-bold text-ink">Cocky</span>
        </Link>

        <nav className="absolute left-1/2 flex -translate-x-1/2 items-center gap-[60px]" aria-label="주요 메뉴">
          {navItems.map((item) => {
            const isActive = isNavActive(item.matches, pathname)
            return (
              <Link key={item.to} to={item.to} className="flex flex-col items-center gap-[6px]" aria-current={isActive ? 'page' : undefined}>
                <span className={clsx('text-[14px] font-semibold', isActive ? 'text-brand' : 'text-nav')}>{item.label}</span>
                <span className={clsx('h-[3px] w-[30px] rounded-[2px]', isActive ? 'bg-brand' : 'bg-transparent')} />
              </Link>
            )
          })}
        </nav>

        <div className="relative ml-auto" ref={menuRef}>
          {user ? (
            <>
              <button
                type="button"
                className="flex size-[40px] items-center justify-center rounded-full bg-brand text-[12px] font-bold text-white"
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                {user.name.slice(-2)}
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-[48px] w-[140px] rounded-control bg-surface p-[6px] shadow-card" role="menu">
                  <p className="px-[10px] py-[6px] text-[12px] text-subtle">
                    {user.grade}학년 {user.classNo}반
                  </p>
                  <button
                    type="button"
                    role="menuitem"
                    className="w-full rounded-chip px-[10px] py-[8px] text-left text-[13px] font-bold text-ink hover:bg-pill"
                    onClick={async () => {
                      setMenuOpen(false)
                      await signOut()
                      navigate('/')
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
              onClick={() => navigate('/login')}
              className="h-[44px] w-[96px] rounded-chip bg-[#374151] text-[13px] font-bold text-white"
            >
              로그인
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
