import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, type Location } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { authApi } from '../api/services'
import { useAuth } from '../auth/useAuth'
import LanguageToggle from '../components/ui/LanguageToggle'
import { readReturnPath, saveReturnPath } from '../lib/returnPath'
import { t, type Message } from '../lib/i18n'

const OAUTH_STATE_KEY = 'cocky.datagsm.oauthState'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { refresh, isAuthenticated } = useAuth()
  const [error, setError] = useState<Message | null>(null)
  const [busy, setBusy] = useState(false)

  const oauthHandledRef = useRef(false)

  // DataGSM에 다녀오면 router state가 사라져서 미리 저장한다. 돌아온 요청(code·error)이면 저장해 둔 값을 유지한다.
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.has('code') || params.has('error')) return
    const from = (location.state as { from?: Location } | null)?.from
    saveReturnPath(from ? `${from.pathname}${from.search}${from.hash}` : null)
  }, [location])

  useEffect(() => {
    if (isAuthenticated) {
      navigate(readReturnPath(), { replace: true })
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
        // DataGSM이 보낸 설명은 사전에 없어서 받은 그대로 나온다.
        setError((params.get('error_description') as Message | null) || 'DataGSM 인증을 완료하지 못했어요.')
        window.history.replaceState({}, '', '/login')
      }
      return
    }

    const receivedState = params.get('state')
    const savedState = sessionStorage.getItem(OAUTH_STATE_KEY)
    sessionStorage.removeItem(OAUTH_STATE_KEY)
    window.history.replaceState({}, '', '/login')
    if (!savedState || receivedState !== savedState) {
      setError('인증 상태가 일치하지 않아요. 다시 로그인해 주세요.')
      return
    }

    setBusy(true)
    authApi
      .signIn(code)
      .then(() => refresh())
      .then(() => navigate(readReturnPath(), { replace: true }))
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
    <div className="flex min-h-dvh flex-col lg:flex-row">
      {/* 왼쪽: 다크 패널 (코드 에디터 느낌) */}
      <section className="hidden lg:flex lg:w-[480px] lg:shrink-0 lg:flex-col lg:justify-between lg:bg-[#0f1117] lg:px-[48px] lg:py-[48px]">
        <div className="flex items-center gap-[10px]">
          <img src="/images/cocky-logo.webp" alt="" className="size-[28px] rounded-[8px] object-cover" />
          <span className="text-[16px] font-bold text-white/90">Cocky</span>
        </div>

        <div>
          <div className="rounded-[12px] border border-white/10 bg-white/5 p-[20px]">
            <div className="flex gap-[6px]">
              <i className="size-[10px] rounded-full bg-[#ff5f57]" />
              <i className="size-[10px] rounded-full bg-[#febc2e]" />
              <i className="size-[10px] rounded-full bg-[#28c840]" />
            </div>
            <pre className="mt-[16px] font-mono text-[13px] leading-[1.9] text-white/80">
              <span className="text-[#c084fc]">def</span>{' '}
              <span className="text-[#60a5fa]">solve</span>(n):{'\n'}
              {'    '}dp = [<span className="text-[#f59e0b]">0</span>] * (n + <span className="text-[#f59e0b]">1</span>){'\n'}
              {'    '}<span className="text-[#c084fc]">for</span> i <span className="text-[#c084fc]">in</span> range(<span className="text-[#f59e0b]">2</span>, n + <span className="text-[#f59e0b]">1</span>):{'\n'}
              {'        '}dp[i] = dp[i-<span className="text-[#f59e0b]">1</span>] + <span className="text-[#f59e0b]">1</span>{'\n'}
              {'    '}<span className="text-[#c084fc]">return</span> dp[n]
            </pre>
          </div>

          <div className="mt-[16px] inline-flex items-center gap-[8px] rounded-[8px] bg-[#16a34a]/15 px-[14px] py-[8px]">
            <span className="text-[13px] font-semibold text-[#4ade80]">✓ Accepted</span>
            <span className="text-[12px] text-white/40">42ms · 12.4MB</span>
          </div>
        </div>

        <p className="text-[13px] text-white/30">{t('GSM 학생을 위한 코딩 연습장')}</p>
      </section>

      {/* 오른쪽: 로그인 영역 */}
      <section className="relative flex flex-1 flex-col items-center justify-center bg-white px-[24px]">
        <LanguageToggle className="absolute top-[16px] right-[16px] sm:top-[24px] sm:right-[24px]" />
        <div className="flex w-full max-w-[380px] flex-col items-center">
          <img src="/images/cocky-logo.webp" alt="" className="size-[64px] rounded-[16px] object-cover shadow-sm" />
          <h1 className="mt-[20px] text-[28px] font-extrabold tracking-tight text-ink">Cocky</h1>
          <p className="mt-[6px] text-[14px] text-muted lg:hidden">{t('GSM 학생을 위한 코딩 연습장')}</p>

          {error && (
            <div className="mt-[24px] w-full rounded-[10px] bg-danger-soft px-[16px] py-[12px] text-[13px] text-danger" role="alert">
              {t(error)}
            </div>
          )}

          <button
            type="button"
            onClick={startDataGsmLogin}
            disabled={busy}
            className="mt-[40px] h-[48px] w-full rounded-[10px] bg-ink text-[14px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {busy ? t('로그인 중...') : t('DataGSM으로 로그인')}
          </button>
        </div>
      </section>
    </div>
  )
}
