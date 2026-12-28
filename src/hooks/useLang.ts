import { useSyncExternalStore } from 'react'
import { getLang, subscribeLang } from '../lib/i18n'

export function useLang() {
  return useSyncExternalStore(subscribeLang, getLang)
}
