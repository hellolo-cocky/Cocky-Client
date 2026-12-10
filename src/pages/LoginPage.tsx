import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { accountApi, authApi } from '../api/services'
import { useAuth } from '../auth/useAuth'
import AuthAlert from '../components/account/AuthAlert'
import AuthShell from '../components/account/AuthShell'
import Checkbox from '../components/ui/Checkbox'
import TextField from '../components/ui/TextField'

const OAUTH_STATE_KEY = 'cocky.datagsm.oauthState'

export default function LoginPage() {
  const navigate = useNavigate()
  const { refresh } = useAuth()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [keepSignedIn, setKeepSignedIn] = useState(true)
  const [passwordError, setPasswordError] = useState('')
  const [alert, setAlert] = useState<{ title: string; description?: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const oauthHandledRef = useRef(false)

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
    const redirectUri = import.meta.env.VITE_DATAGSM_REDIRECT_URI || `${window.location.origin}/login`
    const url = new URL('https://oauth.authorization.datagsm.kr/v1/oauth/authorize')
    url.search = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: 'code', state }).toString()
    window.location.assign(url.toString())
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAlert(null)
    setPasswordError(password ? '' : '비밀번호를 입력해 주세요.')
    if (!loginId.trim() || !password) {
      setAlert({ title: '아이디 또는 비밀번호가 올바르지 않아요', description: '입력한 정보를 다시 확인해 주세요.' })
      return
    }

    setBusy(true)
    try {
      await accountApi.signIn(loginId.trim(), password, keepSignedIn)
      await refresh()
      navigate('/', { replace: true })
    } catch (error) {
      setAlert({ title: '아이디 또는 비밀번호가 올바르지 않아요', description: getApiErrorMessage(error, '입력한 정보를 다시 확인해 주세요.') })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell>
      <h1 className="text-[30px] font-bold text-ink">다시 만나서 반가워요</h1>
      <p className="mt-[14px] text-[15px] text-muted">아이디와 비밀번호로 로그인해 주세요.</p>

      {alert && <AuthAlert title={alert.title} description={alert.description} />}

      <form className="mt-[32px] w-full max-w-[540px]" onSubmit={handleSubmit}>
        <TextField
          label="아이디 또는 이메일"
          placeholder="아이디 또는 이메일을 입력하세요"
          value={loginId}
          onChange={(event) => setLoginId(event.target.value)}
          autoComplete="username"
          error={alert && !loginId.trim() ? ' ' : undefined}
        />

        <TextField
          fieldClassName="mt-[26px]"
          label="비밀번호"
          type="password"
          placeholder="비밀번호를 입력하세요"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            setPasswordError('')
          }}
          autoComplete="current-password"
          error={passwordError || undefined}
        />

        <div className="mt-[26px] flex items-center">
          <Checkbox label="로그인 유지" checked={keepSignedIn} onChange={setKeepSignedIn} />
          <button
            type="button"
            onClick={() => setAlert({ title: '비밀번호 찾기는 준비 중이에요', description: 'DataGSM 계정으로 로그인하거나 관리자에게 문의해 주세요.' })}
            className="ml-auto text-[14px] font-semibold text-muted"
          >
            비밀번호 찾기
          </button>
        </div>

        <button type="submit" disabled={busy} className="mt-[26px] h-[52px] w-full rounded-control bg-brand text-[16px] font-bold text-white disabled:opacity-60">
          {busy ? '로그인 중' : '로그인'}
        </button>

        <button type="button" onClick={startDataGsmLogin} className="mt-[14px] h-[52px] w-full rounded-control border border-line bg-surface text-[15px] font-bold text-ink">
          DataGSM 계정으로 로그인
        </button>
      </form>

      <div className="mt-[26px] h-px w-full max-w-[540px] bg-line" />

      <p className="mt-[26px] text-[14px] text-muted">
        아직 계정이 없나요?{' '}
        <Link to="/signup" className="ml-[8px] font-bold text-brand">
          회원가입
        </Link>
      </p>
    </AuthShell>
  )
}
