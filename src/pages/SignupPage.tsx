import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { accountApi } from '../api/services'
import AuthAlert from '../components/account/AuthAlert'
import AuthShell from '../components/account/AuthShell'
import Checkbox from '../components/ui/Checkbox'
import ChoiceChips from '../components/ui/ChoiceChips'
import TextField from '../components/ui/TextField'

const generations = ['8기', '9기', '10기'] as const
const departments = ['SW개발과', '스마트IoT과', 'AI과'] as const

const passwordRule = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/

type Generation = (typeof generations)[number]
type Department = (typeof departments)[number]

export default function SignupPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [generation, setGeneration] = useState<Generation | null>(null)
  const [department, setDepartment] = useState<Department | null>(null)
  const [agreed, setAgreed] = useState(false)
  const [loginIdError, setLoginIdError] = useState('')
  const [loginIdChecked, setLoginIdChecked] = useState(false)
  const [alert, setAlert] = useState<{ title: string; description?: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const passwordError = password && !passwordRule.test(password) ? '영문과 숫자 포함 8자 이상' : ''
  const confirmError = passwordConfirm && password !== passwordConfirm ? '비밀번호가 일치하지 않아요.' : ''
  const canSubmit =
    Boolean(name.trim()) &&
    Boolean(loginId.trim()) &&
    loginIdChecked &&
    !loginIdError &&
    !passwordError &&
    !confirmError &&
    Boolean(password) &&
    Boolean(passwordConfirm) &&
    Boolean(generation) &&
    Boolean(department) &&
    agreed

  const checkLoginId = async () => {
    if (!loginId.trim()) {
      setLoginIdError('아이디를 입력해 주세요.')
      return
    }
    try {
      const available = await accountApi.checkLoginId(loginId.trim())
      setLoginIdChecked(available)
      setLoginIdError(available ? '' : '이미 사용 중인 아이디에요.')
    } catch (error) {
      setLoginIdChecked(false)
      setLoginIdError(getApiErrorMessage(error, '아이디를 확인하지 못했어요.'))
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit || !generation || !department) return
    setAlert(null)
    setBusy(true)
    try {
      await accountApi.signUp({
        name: name.trim(),
        loginId: loginId.trim(),
        password,
        generation: Number(generation.replace('기', '')),
        department,
      })
      navigate('/login', { replace: true })
    } catch (error) {
      setAlert({ title: '회원가입을 완료하지 못했어요', description: getApiErrorMessage(error, '입력한 내용을 다시 확인해 주세요.') })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell>
      <h1 className="text-[30px] font-bold text-ink">회원가입</h1>
      <p className="mt-[14px] text-[15px] text-muted">Cocky에서 사용할 계정을 만들어 주세요.</p>

      {alert && <AuthAlert title={alert.title} description={alert.description} />}

      <form className="mt-[28px] w-[540px]" onSubmit={handleSubmit}>
        <TextField label="이름" placeholder="이름을 입력하세요" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />

        <TextField
          fieldClassName="mt-[20px]"
          label="아이디"
          placeholder="아이디를 입력하세요"
          value={loginId}
          onChange={(event) => {
            setLoginId(event.target.value)
            setLoginIdChecked(false)
            setLoginIdError('')
          }}
          autoComplete="username"
          error={loginIdError || undefined}
          suffix={
            <button type="button" onClick={checkLoginId} className="h-[48px] shrink-0 rounded-control border border-line bg-surface px-[18px] text-[14px] font-bold text-ink">
              중복 확인
            </button>
          }
        />

        <div className="mt-[20px] flex gap-[20px]">
          <TextField
            fieldClassName="w-[260px]"
            label="비밀번호"
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            error={passwordError || undefined}
          />
          <TextField
            fieldClassName="w-[260px]"
            label="비밀번호 확인"
            type="password"
            placeholder="비밀번호 확인"
            value={passwordConfirm}
            onChange={(event) => setPasswordConfirm(event.target.value)}
            autoComplete="new-password"
            error={confirmError || undefined}
          />
        </div>

        <div className="mt-[22px]">
          <ChoiceChips label="기수" options={generations} value={generation} onChange={setGeneration} />
        </div>

        <div className="mt-[22px]">
          <ChoiceChips label="학과" options={departments} value={department} onChange={setDepartment} />
        </div>

        <Checkbox className="mt-[24px]" label="이용약관과 개인정보 처리에 동의해요" checked={agreed} onChange={setAgreed} />

        <button type="submit" disabled={!canSubmit || busy} className="mt-[24px] h-[52px] w-full rounded-control bg-brand text-[16px] font-bold text-white disabled:bg-brand/45">
          회원가입 완료
        </button>
      </form>

      <p className="mt-[24px] text-[14px] text-muted">
        이미 계정이 있나요?{' '}
        <Link to="/login" className="ml-[8px] font-bold text-brand">
          로그인
        </Link>
      </p>
    </AuthShell>
  )
}
