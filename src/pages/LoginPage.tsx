import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { authApi } from '../api/services'
import { useAuth } from '../auth/useAuth'

const OAUTH_STATE_KEY = 'cocky.datagsm.oauthState'

export default function LoginPage() {
  const navigate = useNavigate()
  const { refresh, isAuthenticated } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const oauthHandledRef = useRef(false)

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true })
    }
  }, [isAuthenticated, navigate])

  useEffect(() => {
    if (oauthHandledRef.current) return
    oauthHandledRef.current = true

    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    if (!code) {
      const oauthError = params.get('error')
      if (oauthError) {
        setError(params.get('error_description') || 'DataGSM 인증을 완료하지 못했어요.')
        window.history.replaceState({}, '', '/login')
      }
      return
    }

    const receivedState = params.get('state')
    const savedState = sessionStorage.getItem(OAUTH_STATE_KEY)
    sessionStorage.removeItem(OAUTH_STATE_KEY)
    window.history.replaceState({}, '', '/login')
    if (!receivedState || !savedState || receivedState !== savedState) {
      setError('인증 상태가 일치하지 않아요. 다시 로그인해 주세요.')
      return
    }

    setBusy(true)
    authApi
      .signIn(code)
      .then(() => refresh())
      .then(() => navigate('/', { replace: true }))
      .catch((err) => {
        setError(getApiErrorMessage(err, '로그인하지 못했어요. 잠시 후 다시 시도해 주세요.'))
      })
      .finally(() => setBusy(false))
  }, [navigate, refresh])

  const startDataGsmLogin = () => {
    const clientId = import.meta.env.VITE_DATAGSM_CLIENT_ID as string | undefined
    if (!clientId) {
      setError('DataGSM 클라이언트 설정이 필요합니다.')
      return
    }
    const state = crypto.randomUUID()
    sessionStorage.setItem(OAUTH_STATE_KEY, state)
    const redirectUri = import.meta.env.VITE_DATAGSM_REDIRECT_URI || `${window.location.origin}/auth/callback`
    const url = new URL('https://oauth.authorization.datagsm.kr/v1/oauth/authorize')
    url.search = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: 'code', state }).toString()
    window.location.assign(url.toString())
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-[24px]">
      <div className="flex w-full max-w-[400px] flex-col items-center">
        <img src="/assets/cocky-logo.png" alt="" className="size-[72px] rounded-[18px] object-cover" />
        <h1 className="mt-[20px] text-[32px] font-extrabold tracking-tight text-ink">Cocky</h1>
        <p className="mt-[8px] text-[15px] text-muted">GSM 학생을 위한 코딩 연습장</p>

        {error && (
          <div className="mt-[32px] w-full rounded-[12px] bg-danger-soft px-[16px] py-[12px] text-[13px] text-danger" role="alert">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={startDataGsmLogin}
          disabled={busy}
          className="mt-[40px] flex h-[52px] w-full items-center justify-center gap-[12px] rounded-[12px] border border-line bg-white text-[15px] font-semibold text-ink shadow-sm transition-colors hover:bg-pill disabled:opacity-50"
        >
          <span className="flex size-[28px] items-center justify-center rounded-[6px] bg-brand text-[13px] font-bold text-white">D</span>
          {busy ? '로그인 중...' : 'DataGSM으로 계속하기'}
        </button>

        <p className="mt-[16px] text-center text-[13px] text-subtle">
          GSM 학생 계정으로 로그인하면 자동으로 가입돼요.
        </p>
      </div>

      <p className="mt-[80px] text-[12px] text-subtle">&copy; 2025 Cocky. All rights reserved.</p>
    </div>
  )
}
