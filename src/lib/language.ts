import type { Language } from '../api/types'

const labels: Record<Language, string> = {
  PYTHON: 'Python',
  C: 'C',
  JAVA: 'Java',
}

export function languageLabel(language: Language | string) {
  return labels[language as Language] ?? language
}
