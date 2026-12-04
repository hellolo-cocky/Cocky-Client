import { Link } from 'react-router-dom'

const codeLines = [
  [{ text: '# 1001번 A+B', tone: 'comment' as const }],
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

export default function HomeHero({ slideCount = 3, activeSlide = 0 }: { slideCount?: number; activeSlide?: number }) {
  return (
    <section
      className="relative h-[400px] w-full overflow-hidden rounded-card"
      style={{ backgroundImage: 'linear-gradient(158deg, #0d142b 0%, #173385 71.429%)' }}
      aria-label="Cocky 소개"
    >
      <img src="/assets/hero-glow-1.svg" alt="" className="pointer-events-none absolute left-[980px] top-[100px] size-[540px]" />
      <img src="/assets/hero-glow-2.svg" alt="" className="pointer-events-none absolute left-[700px] top-[-240px] size-[660px]" />

      <div className="relative">
        <span className="absolute left-[64px] top-[64px] inline-flex rounded-full border-[1.5px] border-white px-[16px] py-[7px] text-[14px] font-semibold text-white">
          Cocky 코딩 연습장
        </span>

        <h1 className="absolute left-[64px] top-[112px] text-[46px] leading-[1.22] font-extrabold text-white">
          매일 한 문제로
          <br />
          <span className="text-[#7da3ff]">코딩 실력을 키워보세요</span>
        </h1>

        <p className="absolute left-[64px] top-[246px] text-[16px] leading-[1.55] text-white opacity-85">
          백준처럼 딱딱하지 않게, 오늘 추천 문제부터 풀이와 피드백까지
          <br />한 번에 이어서 풀어보세요.
        </p>

        <Link
          to="/problems"
          className="absolute left-[64px] top-[316px] inline-flex items-center gap-[8px] rounded-full bg-white py-[13px] pr-[20px] pl-[24px] font-bold text-ink"
        >
          <span className="text-[16px]">지금 시작하기</span>
          <span className="text-[20px]" aria-hidden="true">
            ›
          </span>
        </Link>

        <div className="absolute left-[700px] top-[64px] h-[272px] w-[500px] overflow-hidden rounded-[14px] border border-white/12 bg-[#0f1421] shadow-[0px_24px_48px_0px_rgba(0,0,0,0.4)]">
          <div className="flex h-[40px] items-center gap-[8px] bg-[#171c2b] pl-[16px]">
            <i className="size-[10px] rounded-full bg-[#ff5f57]" />
            <i className="size-[10px] rounded-full bg-[#febc2e]" />
            <i className="size-[10px] rounded-full bg-[#28c840]" />
            <span className="ml-[16px] font-mono text-[12px] text-[#99a6bf]">1001_A+B.py</span>
          </div>
          <div className="pt-[19px] pl-[19px] font-mono text-[14px]">
            {codeLines.map((line, index) => (
              <p key={index} className="flex h-[28px] items-center">
                <span className="w-[32px] shrink-0 text-[13px] text-[#738099]">{index + 1}</span>
                <span>
                  {line.map((part, partIndex) => (
                    <span key={partIndex} className={toneClass[part.tone]}>
                      {part.text}
                    </span>
                  ))}
                  {index === codeLines.length - 1 && <i className="ml-[2px] inline-block h-[18px] w-[2px] translate-y-[4px] bg-[#66b2ff]" />}
                </span>
              </p>
            ))}
          </div>
        </div>

        <div className="absolute left-[640px] top-[262px] flex h-[84px] w-[236px] items-center gap-[12px] rounded-[14px] bg-white pl-[18px] shadow-[0px_16px_32px_0px_rgba(0,0,0,0.25)]">
          <span className="flex size-[36px] items-center justify-center rounded-full bg-[#dbf7e5] text-[18px] font-bold text-[#17994d]" aria-hidden="true">
            ✓
          </span>
          <span>
            <strong className="block text-[16px] font-bold text-[#17994d]">Accepted</strong>
            <span className="text-[12px] text-muted">40 ms · 31256 KB</span>
          </span>
        </div>

        <div className="absolute left-[632px] top-[368px] flex h-[8px] items-center gap-[8px]">
          {Array.from({ length: slideCount }, (_, index) => (
            <i key={index} className={index === activeSlide ? 'size-[8px] rounded-full bg-white' : 'size-[8px] rounded-full bg-white/35'} />
          ))}
        </div>
      </div>
    </section>
  )
}
