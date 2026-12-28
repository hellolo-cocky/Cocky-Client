import clsx from 'clsx'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatScore } from '../../lib/ranking'
import BannerShell from './BannerShell'
import { t, type Message } from '../../lib/i18n'
import type { RankingEntry } from '../../api/types'

export type HeroWeekday = { label: Message; count: number }

type HomeHeroProps = {
  rankings: RankingEntry[]
  myRanking: RankingEntry | null
  weekdays: HeroWeekday[]
  lastFeedback: string | null
}

const codeLines = () => [
  [{ text: t('# 1001번 A+B'), tone: 'comment' as const }],
  [
    { text: 'import', tone: 'keyword' as const },
    { text: ' sys', tone: 'plain' as const },
  ],
  [{ text: ' ', tone: 'plain' as const }],
  [
    { text: 'a, b = ', tone: 'plain' as const },
    { text: 'map', tone: 'builtin' as const },
    { text: '(', tone: 'plain' as const },
    { text: 'int', tone: 'builtin' as const },
    { text: ', ', tone: 'plain' as const },
    { text: 'input', tone: 'builtin' as const },
    { text: '().', tone: 'plain' as const },
    { text: 'split', tone: 'builtin' as const },
    { text: '())', tone: 'plain' as const },
  ],
  [
    { text: 'print', tone: 'builtin' as const },
    { text: '(a + b)', tone: 'plain' as const },
  ],
]

const toneClass = {
  comment: 'text-[#738099]',
  keyword: 'text-[#c78cff]',
  builtin: 'text-[#66b2ff]',
  plain: 'text-[#e0e5f2]',
}

const rankBadgeColor = ['bg-[#fabf26]', 'bg-[#b2bdcc]', 'bg-[#cc854d]']

function CodePreview() {
  const lines = codeLines()

  return (
    <>
      <div className="absolute top-[64px] right-[120px] h-[272px] w-[500px] overflow-hidden rounded-[14px] border border-white/12 bg-[#0f1421] shadow-[0px_24px_48px_0px_rgba(0,0,0,0.4)]">
        <div className="flex h-[40px] items-center gap-[8px] bg-[#171c2b] pl-[16px]">
          <i className="size-[10px] rounded-full bg-[#ff5f57]" />
          <i className="size-[10px] rounded-full bg-[#febc2e]" />
          <i className="size-[10px] rounded-full bg-[#28c840]" />
          <span className="ml-[16px] font-mono text-[12px] text-[#99a6bf]">1001_A+B.py</span>
        </div>
        <div className="pt-[19px] pl-[19px] font-mono text-[14px]">
          {lines.map((line, index) => (
            <p key={index} className="flex h-[28px] items-center">
              <span className="w-[32px] shrink-0 text-[13px] text-[#738099]">{index + 1}</span>
              <span>
                {line.map((part, partIndex) => (
                  <span key={partIndex} className={toneClass[part.tone]}>
                    {part.text}
                  </span>
                ))}
                {index === lines.length - 1 && <i className="ml-[2px] inline-block h-[18px] w-[2px] translate-y-[4px] bg-[#66b2ff]" />}
              </span>
            </p>
          ))}
        </div>
      </div>

      <div className="absolute top-[262px] right-[444px] flex h-[84px] w-[236px] items-center gap-[12px] rounded-[14px] bg-white pl-[18px] shadow-[0px_16px_32px_0px_rgba(0,0,0,0.25)]">
        <span className="flex size-[36px] items-center justify-center rounded-full bg-[#dbf7e5] text-[18px] font-bold text-[#17994d]" aria-hidden="true">
          ✓
        </span>
        <span>
          <strong className="block text-[16px] font-bold text-[#17994d]">Accepted</strong>
          <span className="text-[12px] text-muted">40 ms · 31256 KB</span>
        </span>
      </div>
    </>
  )
}

function RankingPreview({ rankings, myRanking }: { rankings: RankingEntry[]; myRanking: RankingEntry | null }) {
  const top = rankings.slice(0, 3)

  return (
    <div className="absolute top-[58px] right-[140px] h-[284px] w-[420px] overflow-hidden rounded-[18px] bg-white px-[24px] pt-[22px] shadow-[0px_24px_48px_0px_rgba(0,0,0,0.3)]">
      <div className="flex items-baseline justify-between">
        <strong className="text-[16px] font-bold text-ink">{t('주간 랭킹')}</strong>
        <span className="text-[13px] font-medium text-muted">{t('이번 주')}</span>
      </div>

      <ul className="mt-[18px] flex flex-col gap-[20px]">
        {top.length ? (
          top.map((entry, index) => (
            <li key={entry.userId} className="flex items-center">
              <span className={clsx('flex size-[32px] items-center justify-center rounded-full text-[13px] font-bold text-white', rankBadgeColor[index])}>{entry.rank}</span>
              <span className="ml-[14px] truncate text-[15px] font-semibold text-ink">{entry.nickname}</span>
              <span className="ml-auto text-[14px] font-bold text-ink">{formatScore(entry.score)}</span>
            </li>
          ))
        ) : (
          <li className="text-[14px] text-muted">{t('아직 집계된 순위가 없어요.')}</li>
        )}
      </ul>

      {myRanking && (
        <div className="absolute inset-x-[12px] bottom-[22px] flex h-[48px] items-center rounded-control bg-[#f2edff] px-[12px]">
          <span className="flex size-[32px] items-center justify-center rounded-full bg-[#542e9e] text-[13px] font-bold text-white">{myRanking.rank}</span>
          <span className="ml-[14px] truncate text-[15px] font-bold text-ink">{myRanking.nickname}{t(' (나)')}</span>
          <span className="ml-auto text-[14px] font-bold text-[#542e9e]">{formatScore(myRanking.score)}</span>
        </div>
      )}
    </div>
  )
}

function SundayPreview({ weekdays, lastFeedback }: { weekdays: HeroWeekday[]; lastFeedback: string | null }) {
  return (
    <>
      <div className="absolute top-[64px] right-[120px] h-[150px] w-[460px] overflow-hidden rounded-[18px] bg-white px-[24px] pt-[22px] shadow-[0px_24px_48px_0px_rgba(0,0,0,0.3)]">
        <strong className="text-[16px] leading-[19px] font-bold text-ink">{t('이번 주 제출')}</strong>
        <div className="mt-[17px] flex gap-[8px]">
          {weekdays.map((day, index) => (
            <div key={day.label} className={clsx('h-[72px] w-[52px] rounded-control pt-[10px] text-center', index === 6 ? 'bg-[#0d6b6b] text-white' : 'bg-pill')}>
              <span className={clsx('block text-[13px] leading-[16px] font-semibold', index === 6 ? 'text-white' : 'text-muted')}>{t(day.label)}</span>
              <span className={clsx('mt-[8px] block leading-[24px] font-bold', index === 6 ? 'text-[13px] text-white' : 'text-[20px] text-ink')}>{index === 6 ? t('열람') : day.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute top-[232px] right-[120px] h-[104px] w-[400px] overflow-hidden rounded-[18px] bg-white px-[24px] pt-[20px] shadow-[0px_16px_32px_0px_rgba(0,0,0,0.25)]">
        <p className="text-[13px] leading-[16px] font-medium text-muted">{t('지난 피드백')}</p>
        <p className="mt-[8px] truncate text-[15px] leading-[18px] font-bold text-ink">{lastFeedback ?? t('아직 받은 피드백이 없어요')}</p>
        <Link to="/retrospect?tab=retrospect" className="mt-[10px] inline-flex rounded-full bg-[#e0f7f2] px-[10px] py-[3px] text-[11px] leading-[13px] font-bold text-[#0d6b6b]">
          {t('풀이 다시 보기')}
        </Link>
      </div>
    </>
  )
}

const SLIDE_COUNT = 3
const SLIDE_INTERVAL = 5000

export default function HomeHero({ rankings, myRanking, weekdays, lastFeedback }: HomeHeroProps) {
  const [activeSlide, setActiveSlide] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % SLIDE_COUNT), SLIDE_INTERVAL)
    return () => window.clearInterval(timer)
  }, [paused, activeSlide])

  const pauseProps = {
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  }

  const dots = (
    <div className="absolute bottom-[26px] left-1/2 flex h-[8px] -translate-x-1/2 items-center gap-[8px] xl:top-[368px] xl:bottom-auto xl:left-[632px] xl:translate-x-0">
      {Array.from({ length: SLIDE_COUNT }, (_, index) => index).map((index) => (
        <button
          key={index}
          type="button"
          aria-label={t('{number}번 배너 보기', { number: index + 1 })}
          aria-current={index === activeSlide}
          onClick={() => setActiveSlide(index)}
          className={clsx('size-[8px] rounded-full', index === activeSlide ? 'bg-white' : 'bg-white/35')}
        />
      ))}
    </div>
  )

  const slides = [
    <BannerShell
      key="intro"
      gradient="linear-gradient(158deg, #0d142b 0%, #173385 71.429%)"
      smallGlow="/images/hero-glow-1.svg"
      largeGlow="/images/hero-glow-2.svg"
      tag={t('Cocky 코딩 연습장')}
      title={t('매일 한 문제로')}
      accentTitle={t('코딩 실력을 키워보세요')}
      accentClass="text-[#7da3ff]"
      description={
        <>
          {t('오늘 추천 문제부터 풀이와 피드백까지')}
          <br />
          {t('한 번에 이어서 풀어보세요.')}
        </>
      }
      cta={{ label: t('지금 시작하기'), to: '/problems' }}
      dots={null}
    >
      <CodePreview />
    </BannerShell>,
    <BannerShell
      key="ranking"
      gradient="linear-gradient(158deg, #1a0f33 0%, #542e9e 71.429%)"
      smallGlow="/images/hero-glow-3.svg"
      largeGlow="/images/hero-glow-4.svg"
      tag={t('이번 주 랭킹')}
      title={t('이번 주 TOP 10에')}
      accentTitle={t('이름을 올려보세요')}
      accentClass="text-[#ccb2ff]"
      description={
        <>
          {t('한 문제를 풀 때마다 점수가 쌓여요.')}
          <br />
          {t('매주 월요일 0시에 순위가 새로 시작돼요.')}
        </>
      }
      cta={{ label: t('랭킹 보러 가기'), to: '/ranking' }}
      dots={null}
    >
      <RankingPreview rankings={rankings} myRanking={myRanking} />
    </BannerShell>,
    <BannerShell
      key="sunday"
      gradient="linear-gradient(158deg, #082429 0%, #0d6b6b 71.429%)"
      smallGlow="/images/hero-glow-3.svg"
      largeGlow="/images/hero-glow-5.svg"
      tag={t('일요일 열람 모드')}
      title={t('일요일엔 쉬어가요')}
      accentTitle={t('지난 풀이를 돌아보는 날')}
      accentClass="text-[#8cf2d9]"
      description={
        <>
          {t('일요일에는 새 문제 대신 한 주 동안 푼 문제와')}
          <br />
          {t('피드백을 다시 볼 수 있어요.')}
        </>
      }
      cta={{ label: t('이번 주 돌아보기'), to: '/retrospect' }}
      dots={null}
    >
      <SundayPreview weekdays={weekdays} lastFeedback={lastFeedback} />
    </BannerShell>,
  ]

  return (
    <section aria-label={t('Cocky 소개')} className="relative overflow-hidden rounded-card" {...pauseProps}>
      <div
        className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${activeSlide * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div key={index} className="w-full shrink-0" aria-hidden={index !== activeSlide}>
            {slide}
          </div>
        ))}
      </div>
      {dots}
    </section>
  )
}
