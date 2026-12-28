import { t, type Message } from './i18n'

const labels: Record<string, Message> = {
  SMART_IOT: '스마트IoT과',
  SW_DEVELOPMENT: '소프트웨어개발과',
  AI: 'AI과',
}

export function departmentLabel(raw: string): string {
  return labels[raw] ? t(labels[raw]) : raw
}
