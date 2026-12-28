import { Component, type ErrorInfo, type ReactNode } from 'react'
import Button from './ui/Button'
import { t } from '../lib/i18n'

type State = { failed: boolean }

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-[20px] font-bold">{t('문제가 생겼어요')}</h1>
        <p className="text-muted">{t('화면을 표시하는 중 오류가 발생했어요. 새로고침해 주세요.')}</p>
        <Button onClick={() => window.location.reload()}>{t('새로고침')}</Button>
      </div>
    )
  }
}
