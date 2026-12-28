import { lazy, Suspense } from 'react'
import type { Language } from '../../api/types'
import PlainEditor from './PlainEditor'
import { t } from '../../lib/i18n'

export type CodeInputProps = {
  language: Language
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

type CodeEditorProps = CodeInputProps & { fileName: string }

// Monaco는 용량이 커서 풀이 화면에 들어왔을 때만 받는다. 받지 못해도 문제는 풀 수 있게 한다.
const MonacoEditor = lazy(() => import('./MonacoEditor').catch(() => ({ default: PlainEditor })))

// Monaco는 모바일 브라우저를 지원하지 않아서 손가락으로 쓰는 기기에서는 기본 입력 칸을 쓴다.
const isTouchDevice = window.matchMedia('(pointer: coarse)').matches

export default function CodeEditor({ fileName, ...input }: CodeEditorProps) {
  return (
    <div className="flex min-h-[240px] flex-1 flex-col bg-[#111827] lg:min-h-0">
      <div className="flex h-[44px] shrink-0 items-center border-b border-white/8">
        <span className="flex h-full items-center bg-[#1b2434] px-[22px] font-mono text-[13px] text-[#9aa6bd]">{fileName}</span>
        <span id="code-editor-hint" className="ml-auto hidden pr-[24px] text-[12px] text-[#64718c] sm:block">
          {t('Esc를 누른 뒤 Tab을 누르면 다음 버튼으로 이동해요')}
        </span>
      </div>

      {isTouchDevice ? (
        <PlainEditor {...input} />
      ) : (
        <Suspense fallback={<p className="px-[24px] py-[18px] text-[13px] text-[#64718c]">{t('에디터를 불러오는 중이에요.')}</p>}>
          <MonacoEditor {...input} />
        </Suspense>
      )}
    </div>
  )
}
