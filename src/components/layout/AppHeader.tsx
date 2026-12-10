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
    <header className="sticky top-0 z-50 h-[64px] w-full border-b border-line-strong bg-surface lg:h-[82px]">
      <div className="relative mx-auto flex h-full max-w-[1440px] items-center gap-[16px] px-[16px] sm:px-[24px] lg:px-[40px] xl:px-[60px]">
        <Link to="/" className="flex shrink-0 items-center gap-[9px]" aria-label="Cocky 홈">
          <img src="/assets/cocky-logo.png" alt="" className="size-[30px] rounded-[10px] object-cover lg:size-[36px]" />
          <span className="hidden text-[21px] font-bold text-ink sm:block">Cocky</span>
        </Link>

        <nav className="flex min-w-0 flex-1 items-center justify-center gap-[20px] overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-[32px] lg:absolute lg:left-1/2 lg:flex-none lg:-translate-x-1/2 lg:gap-[60px] lg:overflow-visible [&::-webkit-scrollbar]:hidden" aria-label="주요 메뉴">
          {navItems.map((item) => {
            const isActive = isNavActive(item.matches, pathname)
            return (
              <Link key={item.to} to={item.to} className="flex shrink-0 flex-col items-center gap-[6px]" aria-current={isActive ? 'page' : undefined}>
                <span className={clsx('text-[14px] font-semibold', isActive ? 'text-brand' : 'text-nav')}>{item.label}</span>
                <span className={clsx('h-[3px] w-[30px] rounded-[2px]', isActive ? 'bg-brand' : 'bg-transparent')} />
              </Link>
            )
          })}
        </nav>

        <div className="relative ml-auto shrink-0" ref={menuRef}>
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
              className="h-[38px] w-[78px] rounded-chip bg-[#374151] text-[13px] font-bold text-white lg:h-[44px] lg:w-[96px]"
            >
              로그인
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
