import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { authApi } from '../api/services'
import { useAuth } from '../auth/useAuth'
import AuthAlert from '../components/account/AuthAlert'
import AuthShell from '../components/account/AuthShell'

const OAUTH_STATE_KEY = 'cocky.datagsm.oauthState'

export default function LoginPage() {
  const navigate = useNavigate()
  const { refresh, isAuthenticated } = useAuth()
  const [alert, setAlert] = useState<{ title: string; description?: string } | null>(null)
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
        setAlert({ title: 'DataGSM 인증을 완료하지 못했어요', description: params.get('error_description') || undefined })
        window.history.replaceState({}, '', '/login')
      }
      return
    }

    const receivedState = params.get('state')
    const savedState = sessionStorage.getItem(OAUTH_STATE_KEY)
    sessionStorage.removeItem(OAUTH_STATE_KEY)
    window.history.replaceState({}, '', '/login')
    if (!receivedState || !savedState || receivedState !== savedState) {
      setAlert({ title: '인증 상태가 일치하지 않아요', description: '처음부터 다시 로그인해 주세요.' })
      return
    }

    setBusy(true)
    authApi
      .signIn(code)
      .then(() => refresh())
      .then(() => navigate('/', { replace: true }))
      .catch((error) => {
        setAlert({ title: '로그인하지 못했어요', description: getApiErrorMessage(error, '잠시 후 다시 시도해 주세요.') })
      })
      .finally(() => setBusy(false))
  }, [navigate, refresh])

  const startDataGsmLogin = () => {
    const clientId = import.meta.env.VITE_DATAGSM_CLIENT_ID as string | undefined
    if (!clientId) {
      setAlert({ title: 'DataGSM 설정이 없어요', description: 'VITE_DATAGSM_CLIENT_ID 설정이 필요합니다.' })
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
    <AuthShell>
      <h1 className="text-[30px] font-bold text-ink">다시 만나서 반가워요</h1>
      <p className="mt-[14px] text-[15px] text-muted">DataGSM 계정으로 로그인해 주세요.</p>

      {alert && <AuthAlert title={alert.title} description={alert.description} />}

      <div className="mt-[32px] w-full max-w-[540px]">
        <button
          type="button"
          onClick={startDataGsmLogin}
          disabled={busy}
          className="h-[56px] w-full rounded-control bg-brand text-[16px] font-bold text-white disabled:opacity-60"
        >
          {busy ? '로그인 중' : 'DataGSM 계정으로 로그인'}
        </button>

        <p className="mt-[20px] text-center text-[14px] text-muted">
          GSM 학생 계정으로 로그인하면 자동으로 가입돼요.
        </p>
      </div>
    </AuthShell>
  )
}
