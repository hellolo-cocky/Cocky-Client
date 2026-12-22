import { useMemo } from 'react'

type CodeEditorProps = {
  fileName: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export default function CodeEditor({ fileName, value, onChange, disabled }: CodeEditorProps) {
  const lineCount = useMemo(() => Math.max(value.split('\n').length, 24), [value])

  return (
    <div className="flex min-h-[240px] flex-1 flex-col bg-[#111827] lg:min-h-0">
      <div className="flex h-[44px] shrink-0 items-center border-b border-white/8">
        <span className="flex h-full items-center bg-[#1b2434] px-[22px] font-mono text-[13px] text-[#9aa6bd]">{fileName}</span>
      </div>

      <div className="flex min-h-0 flex-1 overflow-auto py-[18px]">
        <div aria-hidden="true" className="sticky left-0 z-1 w-[52px] shrink-0 bg-[#111827] pr-[14px] text-right font-mono text-[13px] leading-[1.75] text-[#4b5563]">
          {Array.from({ length: lineCount }, (_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>

        <textarea
          className="field-sizing-content self-start min-h-full flex-[1_0_auto] resize-none overflow-hidden bg-transparent pr-[24px] font-mono text-[13px] leading-[1.75] text-[#e5ebf5] outline-none"
          spellCheck={false}
          wrap="off"
          rows={lineCount}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          aria-label="코드 입력"
        />
      </div>
    </div>
  )
}
