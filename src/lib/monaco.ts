import { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor/editor/editor.api'
import 'monaco-editor/features/register.all'
import 'monaco-editor/languages/definitions/cpp/register'
import 'monaco-editor/languages/definitions/java/register'
import 'monaco-editor/languages/definitions/python/register'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import type { Language } from '../api/types'
import { codeCompletions } from './codeCompletions'

// 이 파일을 불러오면 Monaco 전체가 따라오므로 풀이 화면의 MonacoEditor에서만 가져온다.
self.MonacoEnvironment = { getWorker: () => new EditorWorker() }
loader.config({ monaco })

export const MONACO_THEME = 'cocky-dark'

export const monacoLanguageIds: Record<Language, string> = { PYTHON: 'python', C: 'c', JAVA: 'java' }

// 문법 색상은 cocky-runner의 tokens.css, 배경과 글자색은 풀이 화면을 따른다.
monaco.editor.defineTheme(MONACO_THEME, {
  base: 'vs-dark',
  inherit: false,
  rules: [
    { token: '', foreground: 'e5ebf5' },
    { token: 'keyword', foreground: '5b8fd1' },
    { token: 'string', foreground: 'd0bb55' },
    { token: 'number', foreground: '4bb8a6' },
    { token: 'comment', foreground: '7a828e', fontStyle: 'italic' },
  ],
  colors: {
    'editor.background': '#111827',
    'editor.foreground': '#e5ebf5',
    'editorCursor.foreground': '#e5ebf5',
    'editor.lineHighlightBackground': '#1b2434',
    'editorLineNumber.foreground': '#4b5563',
    'editorLineNumber.activeForeground': '#9aa6bd',
  },
})

for (const [language, { keywords, names }] of Object.entries(codeCompletions)) {
  monaco.languages.registerCompletionItemProvider(monacoLanguageIds[language as Language], {
    provideCompletionItems(model, position) {
      const { word, startColumn, endColumn } = model.getWordUntilPosition(position)
      if (!word) return { suggestions: [] }

      const { CompletionItemKind } = monaco.languages
      const kinds = new Map<string, monaco.languages.CompletionItemKind>()
      // 코드에 이미 쓴 이름도 띄운다. 지금 입력 중인 단어는 뺀다.
      const caret = model.getOffsetAt(position)
      for (const match of model.getValue().matchAll(/[\p{L}_][\p{L}\p{N}_]*/gu)) {
        const typing = match.index < caret && caret <= match.index + match[0].length
        if (!typing) kinds.set(match[0], CompletionItemKind.Text)
      }
      for (const name of names) kinds.set(name, CompletionItemKind.Function)
      for (const keyword of keywords) kinds.set(keyword, CompletionItemKind.Keyword)

      const range = new monaco.Range(position.lineNumber, startColumn, position.lineNumber, endColumn)
      return { suggestions: Array.from(kinds, ([label, kind]) => ({ label, kind, insertText: label, range })) }
    },
  })
}
