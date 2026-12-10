import type { ReactNode } from 'react'

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1160px] overflow-hidden rounded-card bg-surface shadow-card xl:min-h-[880px]">
      <div className="relative hidden w-[460px] shrink-0 overflow-hidden px-[48px] py-[64px] xl:block" style={{ backgroundImage: 'linear-gradient(125deg, #0d142b 0%, #173385 71.429%)' }}>
        <span className="inline-flex rounded-full border border-white px-[14px] py-[6px] text-[13px] font-bold text-white">Cocky 코딩 연습장</span>

        <h2 className="mt-[32px] text-[38px] leading-[1.25] font-extrabold text-white">
          매일 한 문제로
          <br />
          <span className="text-[#7da3ff]">
            코딩 실력을
            <br />
            키워보세요
          </span>
        </h2>

        <p className="mt-[34px] text-[15px] leading-[1.6] text-[#ccd6eb]">
          추천 문제, AI 피드백, 랭킹까지
          <br />한 계정으로 이어져요.
        </p>

        <div className="absolute left-[48px] top-[560px] h-[150px] w-[364px] overflow-hidden rounded-[16px] border border-white/12 bg-[#0f1421] px-[17px] pt-[17px]">
          <div className="flex gap-[6px]">
            <i className="size-[9px] rounded-full bg-[#ff5f57]" />
            <i className="size-[9px] rounded-full bg-[#febc2e]" />
            <i className="size-[9px] rounded-full bg-[#28c840]" />
          </div>
          <pre className="mt-[15px] font-mono text-[13px] leading-[1.8] text-[#e0e5f2]">
            a, b = map(int, input().split()){'\n'}print(a + b)
          </pre>
        </div>

        <div className="absolute left-[48px] top-[730px] inline-flex items-center gap-[8px] rounded-control bg-white px-[14px] py-[10px]">
          <span className="text-[14px] font-bold text-[#17994d]">✓ Accepted</span>
          <span className="text-[13px] font-medium text-muted">40 ms</span>
        </div>
      </div>

      <div className="w-full px-[24px] py-[48px] sm:px-[48px] xl:w-[700px] xl:shrink-0 xl:px-[80px] xl:py-[72px]">{children}</div>
    </div>
  )
}
