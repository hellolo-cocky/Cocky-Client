import { useMemo, useRef, type KeyboardEvent } from 'react'
import { breakLine, indentCode, outdentCode, type CodeEdit } from '../../lib/codeIndent'

type CodeEditorProps = {
  fileName: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

/** 실행 취소(Ctrl+Z)가 되도록 값을 직접 바꾸지 않고 입력한 것처럼 넣는다. */
function applyEdit(textarea: HTMLTextAreaElement, { from, to, text, selectionStart, selectionEnd }: CodeEdit) {
  textarea.setSelectionRange(from, to)
  if (text) document.execCommand('insertText', false, text)
  else document.execCommand('delete')
  textarea.setSelectionRange(selectionStart, selectionEnd)
}

export default function CodeEditor({ fileName, value, onChange, disabled }: CodeEditorProps) {
  const lineCount = useMemo(() => Math.max(value.split('\n').length, 24), [value])
  // Esc 다음의 Tab은 가로채지 않아서 키보드만으로도 편집기를 벗어날 수 있다.
  const leavingRef = useRef(false)

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing || event.key === 'Shift') return
    const leaving = leavingRef.current
    leavingRef.current = event.key === 'Escape'
    if (event.ctrlKey || event.altKey || event.metaKey) return

    const textarea = event.currentTarget
    const { selectionStart, selectionEnd } = textarea
    if (event.key === 'Tab') {
      if (leaving) return
      event.preventDefault()
      const edit = event.shiftKey ? outdentCode(value, selectionStart, selectionEnd) : indentCode(value, selectionStart, selectionEnd)
      if (edit) applyEdit(textarea, edit)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      applyEdit(textarea, breakLine(value, selectionStart, selectionEnd))
    }
  }

  return (
    <div className="flex min-h-[240px] flex-1 flex-col bg-[#111827] lg:min-h-0">
      <div className="flex h-[44px] shrink-0 items-center border-b border-white/8">
        <span className="flex h-full items-center bg-[#1b2434] px-[22px] font-mono text-[13px] text-[#9aa6bd]">{fileName}</span>
        <span id="code-editor-hint" className="ml-auto hidden pr-[24px] text-[12px] text-[#64718c] sm:block">
          Esc를 누른 뒤 Tab을 누르면 다음 버튼으로 이동해요
        </span>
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
          onKeyDown={handleKeyDown}
          onBlur={() => {
            leavingRef.current = false
          }}
          aria-label="코드 입력"
          aria-describedby="code-editor-hint"
        />
      </div>
    </div>
  )
}
