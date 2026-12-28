import { t } from '../../lib/i18n'

/** 언어를 바꾸면 이미 나온 결과도 따라 바뀌도록 text는 그릴 때 부르는 함수로 둔다. */
export type RunLine = { tone: 'success' | 'danger' | 'muted'; text: () => string }

const toneClass: Record<RunLine['tone'], string> = {
  success: 'text-[#4ade80]',
  danger: 'text-[#fca5a5]',
  muted: 'text-[#8b97ad]',
}

export default function RunConsole({ lines, running }: { lines: RunLine[]; running: boolean }) {
  return (
    <section className="h-[200px] shrink-0 overflow-y-auto border-t border-white/8 lg:w-1/2 lg:border-l bg-[#0f1624] [color-scheme:dark] px-[24px] py-[18px]" aria-live="polite">
      <h2 className="font-mono text-[13px] text-[#8b97ad]">{t('실행 결과')}</h2>
      <div className="mt-[14px] flex flex-col gap-[8px]">
        {running && <p className="font-mono text-[13px] text-[#8b97ad]">{t('실행 중이에요…')}</p>}
        {!running && lines.length === 0 && <p className="font-mono text-[13px] text-[#64718c]">{t('테스트 실행을 누르면 입력값으로 코드를 돌려봐요.')}</p>}
        {!running &&
          lines.map((line, index) => (
            <p key={index} className={`font-mono text-[13px] break-words whitespace-pre-wrap ${toneClass[line.tone]}`}>
              {line.text()}
            </p>
          ))}
      </div>
    </section>
  )
}
