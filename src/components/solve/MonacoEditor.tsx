import { useMemo } from 'react'
import Editor, { type OnMount } from '@monaco-editor/react'
import { MONACO_THEME, monacoLanguageIds } from '../../lib/monaco'
import { t } from '../../lib/i18n'
import type { CodeInputProps } from './CodeEditor'

const FONT_SIZE = 13

// Esc가 자동완성 창이나 찾기 창을 닫는 데 쓰일 때는 에디터를 벗어나려는 것으로 보지 않는다.
const NOTHING_TO_CLOSE = [
  'editorTextFocus',
  '!suggestWidgetVisible',
  '!findWidgetVisible',
  '!parameterHintsVisible',
  '!inSnippetMode',
  '!editorHasMultipleSelections',
].join(' && ')

const handleMount: OnMount = (editor, monaco) => {
  // Windows에서는 줄바꿈이 \r\n으로 바뀔 수 있어서 어디서나 같은 코드가 제출되게 맞춘다.
  editor.getModel()?.setEOL(monaco.editor.EndOfLineSequence.LF)
  editor.getModel()?.updateOptions({ tabSize: 4, insertSpaces: true })

  // Esc 다음의 Tab은 가로채지 않아서 키보드만으로도 에디터를 벗어날 수 있다.
  const setLeaving = (leaving: boolean) => editor.updateOptions({ tabFocusMode: leaving })
  editor.onKeyDown((event) => {
    if (event.keyCode !== monaco.KeyCode.Tab && event.keyCode !== monaco.KeyCode.Shift) setLeaving(false)
  })
  editor.onMouseDown(() => setLeaving(false))
  editor.onDidBlurEditorWidget(() => setLeaving(false))
  editor.addAction({
    id: 'cocky.leaveEditor',
    label: t('Tab으로 에디터 벗어나기'),
    keybindings: [monaco.KeyCode.Escape],
    keybindingContext: NOTHING_TO_CLOSE,
    run: () => setLeaving(true),
  })

  // 글꼴이 늦게 도착하면 글자 폭이 달라져 커서가 어긋나므로 다시 잰다.
  void document.fonts.load(`${FONT_SIZE}px "JetBrains Mono"`).then(() => monaco.editor.remeasureFonts())
}

export default function MonacoEditor({ language, value, onChange, disabled }: CodeInputProps) {
  const readOnlyMessage = t('지금은 코드를 고칠 수 없어요')
  const ariaLabel = t('코드 입력. Esc를 누른 뒤 Tab을 누르면 다음 버튼으로 이동해요')
  const options = useMemo(
    () => ({
      readOnly: disabled,
      readOnlyMessage: { value: readOnlyMessage },
      ariaLabel,
      fontFamily: getComputedStyle(document.documentElement).getPropertyValue('--font-mono'),
      fontSize: FONT_SIZE,
      lineHeight: 1.75,
      padding: { top: 18, bottom: 18 },
      minimap: { enabled: false },
      stickyScroll: { enabled: false },
      scrollBeyondLastLine: false,
      scrollbar: { alwaysConsumeMouseWheel: false },
      fixedOverflowWidgets: true,
      // 이미 다 입력한 단어에서는 Enter가 바로 줄바꿈이 되게 한다.
      acceptSuggestionOnEnter: 'smart' as const,
    }),
    [disabled, readOnlyMessage, ariaLabel],
  )

  return (
    // Monaco는 부모 크기에 맞춰 그리므로, 내용이 부모를 밀어내지 않게 띄워 둔다.
    <div className="relative h-[420px] lg:h-auto lg:min-h-0 lg:flex-1">
      <div className="absolute inset-0">
        <Editor
          language={monacoLanguageIds[language]}
          theme={MONACO_THEME}
          value={value}
          onChange={(next, event) => {
            if (!event.isEolChange) onChange(next ?? '')
          }}
          onMount={handleMount}
          loading={null}
          options={options}
        />
      </div>
    </div>
  )
}
