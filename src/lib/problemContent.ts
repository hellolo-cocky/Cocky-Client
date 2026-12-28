import { t } from './i18n'

export type ProblemSection = { title: string; body: string }

const knownTitles = ['문제', '입력', '출력', '제한', '힌트', '노트', '예제 입력', '예제 출력'] as const

function isNumberedTitle(text: string, title: string) {
  if (!text.startsWith(`${title} `)) return false
  const suffix = text.slice(title.length + 1).trim()
  return suffix.length > 0 && /^[0-9]+$/.test(suffix)
}

function headingOf(line: string, knownOnly: boolean): string | null {
  const trimmed = line.trim()
  if (!trimmed) return null
  const isMarkdownHeading = /^#{1,6}\s/.test(trimmed)
  const text = trimmed
    .replace(/^#{1,6}\s*/, '')
    .replace(/^\*\*(.+)\*\*$/, '$1')
    .trim()
  if (!text || text.length > 20) return null
  if (knownTitles.some((title) => text === title || isNumberedTitle(text, title))) return text
  return isMarkdownHeading && !knownOnly ? text : null
}

export function parseProblemContent(content: string): ProblemSection[] {
  const sections: ProblemSection[] = []
  let current: ProblemSection | null = null

  for (const line of content.replace(/\r\n/g, '\n').split('\n')) {
    const heading = headingOf(line, !!current && isExampleSection(current.title))
    if (heading) {
      current = { title: heading, body: '' }
      sections.push(current)
      continue
    }
    if (!current) {
      current = { title: '문제', body: '' }
      sections.push(current)
    }
    current.body += current.body ? `\n${line}` : line
  }

  return sections
    .map((section) => ({
      ...section,
      // 예제는 첫 줄의 앞 공백(별 찍기 등)을 보존한다
      body: isExampleSection(section.title) ? section.body.replace(/^\s*\n/, '').trimEnd() : section.body.trim(),
    }))
    .filter((section) => section.body.trim())
}

/** 화면에 보일 제목. `예제 입력 1`처럼 뒤에 붙은 번호는 그대로 둔다. */
export function sectionLabel(title: string) {
  // 서버가 `## 제한 조건`으로 보낸다. 파싱 기준인 knownTitles는 건드리지 않고 표시만 옮긴다.
  if (title === '제한 조건') return t('제한 조건')
  const known = knownTitles.find((item) => title === item || isNumberedTitle(title, item))
  return known ? t(known) + title.slice(known.length) : title
}

export function isExampleSection(title: string) {
  return title.startsWith('예제 입력') || title.startsWith('예제 출력')
}
