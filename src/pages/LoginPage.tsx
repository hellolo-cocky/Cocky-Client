import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { authApi } from '../api/services'
import { useAuth } from '../auth/useAuth'

const OAUTH_STATE_KEY = 'cocky.datagsm.oauthState'

const highlight = 'linear-gradient(180deg, rgba(0,0,0,0) 55%, #2563eb33 55%, #2563eb33 85%, rgba(0,0,0,0) 85%)'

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
    <div className="flex min-h-dvh flex-col bg-white px-[24px] pb-[100px] pt-[32px] lg:flex-row lg:p-[16px]">
      <section className="flex flex-1 flex-col lg:rounded-[16px] lg:bg-canvas lg:px-[64px] lg:pt-[48px]">
        <div className="flex items-center gap-[10px]">
          <img src="/assets/cocky-logo.png" alt="" className="size-[28px] rounded-[8px] object-cover" />
          <span className="text-[16px] font-bold text-ink">cocky</span>
        </div>

        <h1 className="mt-auto text-[80px] font-extrabold leading-[0.95] tracking-[-0.04em] text-ink lg:text-[clamp(5rem,9vw,9rem)]">
          <span style={{ backgroundImage: highlight }}>cocky</span>
        </h1>

        <h2 className="mt-[32px] text-[22px] font-bold leading-[1.4] text-ink lg:text-[28px]">
          매일 한 문제로,{'\n'}
          <br />
          <span style={{ backgroundImage: highlight }}>코딩 실력</span>을 키워보세요
        </h2>

        <div className="mt-[40px] hidden gap-[12px] pb-[48px] lg:flex">
          {['추천 문제', 'AI 피드백', '실시간 랭킹'].map((label) => (
            <span key={label} className="rounded-full border border-line px-[14px] py-[6px] text-[13px] font-medium text-muted">
              {label}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-auto flex flex-col items-center lg:mt-0 lg:flex lg:w-[480px] lg:shrink-0 lg:items-start lg:justify-end lg:px-[48px] lg:pb-[48px]">
        {error && (
          <div className="mb-[16px] w-full rounded-[10px] bg-danger-soft px-[16px] py-[12px] text-[13px] text-danger" role="alert">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={startDataGsmLogin}
          disabled={busy}
          className="fixed right-[24px] bottom-[24px] left-[24px] z-20 flex h-[56px] items-center justify-center rounded-[12px] bg-pill text-[15px] font-semibold text-ink transition-colors hover:bg-line disabled:opacity-50 lg:static lg:w-full lg:max-w-[416px]"
        >
          {busy ? '로그인 중...' : 'DataGSM으로 로그인'}
        </button>
      </section>
    </div>
  )
}
