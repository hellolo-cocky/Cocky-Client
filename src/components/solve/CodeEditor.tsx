import { useMemo } from 'react'

type CodeEditorProps = {
  fileName: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export default function CodeEditor({ fileName, value, onChange, disabled }: CodeEditorProps) {
  const lineCount = useMemo(() => Math.max(value.split('\n').length, 12), [value])

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#111827]">
      <div className="flex h-[44px] items-center border-b border-white/8">
        <span className="flex h-full items-center bg-[#1b2434] px-[22px] font-mono text-[13px] text-[#9aa6bd]">{fileName}</span>
      </div>

      <div className="flex min-h-0 flex-1">
        <div aria-hidden="true" className="w-[52px] shrink-0 py-[18px] text-right font-mono text-[13px] leading-[1.75]">
          {Array.from({ length: lineCount }, (_, index) => (
            <div key={index} className="pr-[14px] text-[#4b5563]">
              {index + 1}
            </div>
          ))}
        </div>

        <textarea
          className="min-h-0 flex-1 resize-none bg-transparent py-[18px] pr-[24px] font-mono text-[13px] leading-[1.75] text-[#e5ebf5] outline-none"
          spellCheck={false}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          aria-label="코드 입력"
        />
      </div>
    </div>
  )
}
