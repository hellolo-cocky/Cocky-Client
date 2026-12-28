import { useMemo, useRef, type KeyboardEvent } from 'react'
import { breakLine, indentCode, outdentCode, type CodeEdit } from '../../lib/codeIndent'
import { t } from '../../lib/i18n'
import type { CodeInputProps } from './CodeEditor'

/** 실행 취소(Ctrl+Z)가 되도록 값을 직접 바꾸지 않고 입력한 것처럼 넣는다. */
function applyEdit(textarea: HTMLTextAreaElement, { from, to, text, selectionStart, selectionEnd }: CodeEdit) {
  textarea.setSelectionRange(from, to)
  if (text) document.execCommand('insertText', false, text)
  else document.execCommand('delete')
  textarea.setSelectionRange(selectionStart, selectionEnd)
}

/** 휴대폰처럼 Monaco를 쓰기 어려운 곳에서 쓰는 입력 칸 */
export default function PlainEditor({ value, onChange, disabled }: CodeInputProps) {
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
        aria-label={t('코드 입력')}
        aria-describedby="code-editor-hint"
      />
    </div>
  )
}
