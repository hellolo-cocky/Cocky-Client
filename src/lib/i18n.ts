import { ja } from './ja'

export type Lang = 'ko' | 'ja'

type MessageKey = keyof typeof ja
type ParamName<K> = K extends `${string}{${infer Name}}${infer Rest}` ? Name | ParamName<Rest> : never

/** 채워 넣을 값이 없는 문구. 상태나 상수에는 번역하지 않은 채로 담아 두고, 화면에 그릴 때 t()로 번역한다. */
export type Message = { [K in MessageKey]: [ParamName<K>] extends [never] ? K : never }[MessageKey]

const LANG_KEY = 'cocky.lang'
const locales: Record<Lang, string> = { ko: 'ko-KR', ja: 'ja-JP' }

function initialLang(): Lang {
  const saved = localStorage.getItem(LANG_KEY)
  if (saved === 'ko' || saved === 'ja') return saved
  return navigator.language.toLowerCase().startsWith('ja') ? 'ja' : 'ko'
}

const JAPANESE_FONT_URL = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;800&display=swap'

function applyLang(next: Lang) {
  document.documentElement.lang = next
  // 한국어로만 쓰는 사람은 받을 필요가 없어서 일본어를 처음 쓸 때 불러온다.
  if (next === 'ja' && !document.querySelector(`link[href="${JAPANESE_FONT_URL}"]`)) {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = JAPANESE_FONT_URL
    document.head.append(link)
  }
}

let lang = initialLang()
applyLang(lang)
const listeners = new Set<() => void>()

export const getLang = () => lang

/** 날짜와 숫자를 표시할 때 쓰는 지역 코드 */
export const locale = () => locales[lang]

export function setLang(next: Lang) {
  lang = next
  localStorage.setItem(LANG_KEY, next)
  applyLang(next)
  for (const listener of listeners) listener()
}

export function subscribeLang(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * 한국어 문구를 지금 언어로 바꾼다. 한국어 문구가 곧 키라서, ja.ts에 없는 문구를 쓰면 타입 오류가 난다.
 * 한국어는 같은데 일본어가 달라야 하면 `문제|단위`처럼 뒤에 쓰임새를 붙인다. 쓰임새는 화면에 나오지 않는다.
 */
export function t<K extends MessageKey>(key: K, ...[params]: [ParamName<K>] extends [never] ? [] : [Record<ParamName<K>, string | number>]): string {
  const message = (lang === 'ja' && ja[key]) || key.split('|')[0]
  if (!params) return message
  return message.replace(/\{(\w+)\}/g, (_, name: string) => String((params as Record<string, string | number>)[name]))
}
