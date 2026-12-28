import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { getApiErrorMessage, isRetryableSubmitError } from '../api/client'
import { learningApi, problemsApi, submissionsApi } from '../api/services'
import AppHeader from '../components/layout/AppHeader'
import { closeTime } from '../lib/closeTime'
import { isNoOpenRound } from '../lib/round'
import CodeEditor from '../components/solve/CodeEditor'
import JudgeFailDialog from '../components/solve/JudgeFailDialog'
import RunConsole, { type RunLine } from '../components/solve/RunConsole'
import SolveTopBar from '../components/solve/SolveTopBar'
import { normalizeOutput, sourceFileName } from '../lib/judge'
import { toLevel } from '../lib/problem'
import { isExampleSection, parseProblemContent, sectionLabel } from '../lib/problemContent'
import { useLang } from '../hooks/useLang'
import { useSundayMode } from '../hooks/useSundayMode'
import { t, type Message } from '../lib/i18n'
import type { Language, ProblemDetail } from '../api/types'

const templates: Record<Language, string> = {
  PYTHON: 'import sys\ninput = sys.stdin.readline\n\n',
  C: '#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n',
  JAVA: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n    }\n}\n',
}

export default function SolvePage() {
  const { problemId } = useParams()
  // 문제가 바뀌면 코드·입력 상태를 새로 시작한다.
  return <SolveScreen key={problemId} />
}

function SolveScreen() {
  const { problemId } = useParams()
  const navigate = useNavigate()
  const [problem, setProblem] = useState<ProblemDetail | null>(null)
  const [deadline, setDeadline] = useState<string | null>(null)
  // 조회에 실패하면 마감인지 알 수 없으므로 막지 않는다.
  const [roundState, setRoundState] = useState<'checking' | 'checked' | 'unknown'>('checking')
  const [deadlinePassed, setDeadlinePassed] = useState(false)
  const [language, setLanguage] = useState<Language>('PYTHON')
  const [code, setCode] = useState('')
  const [ready, setReady] = useState(false)
  const { user } = useAuth()
  const draftKey = user ? `cocky:draft:${user.id}:${problemId}:${language}` : null
  const [stdin, setStdin] = useState('')
  const [stdinEdited, setStdinEdited] = useState(false)
  const [lines, setLines] = useState<RunLine[]>([])
  const [running, setRunning] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [failure, setFailure] = useState<{ message: Message; retryable: boolean } | null>(null)
  const [loadError, setLoadError] = useState<Message | ''>('')
  const readonly = useSundayMode()
  const lang = useLang()

  const id = Number(problemId)

  useEffect(() => {
    if (!problemId || !Number.isInteger(id) || id <= 0) {
      setLoadError('존재하지 않는 문제예요.')
      return
    }

    let active = true
    setLoadError('')
    problemsApi
      .detail(id)
      .then((detail) => {
        if (!active) return
        setProblem(detail)
        setLanguage(detail.language)
      })
      .catch((cause) => {
        if (active) setLoadError(getApiErrorMessage(cause, '문제를 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [id, problemId, lang])

  useEffect(() => {
    if (!Number.isInteger(id)) return
    let active = true
    Promise.all([learningApi.currentRound(), problemsApi.currentRound()])
      .then(([current, roundProblems]) => {
        if (!active) return
        setRoundState('checked')
        setDeadline(roundProblems.problems.some((item) => item.problemId === id) ? current.closeAt : null)
      })
      .catch((cause) => {
        if (active) setRoundState(isNoOpenRound(cause) ? 'checked' : 'unknown')
      })
    return () => {
      active = false
    }
  }, [id])

  // 풀이 도중 마감 시각이 되면 바로 잠근다.
  useEffect(() => {
    if (!deadline) return
    const timer = window.setTimeout(() => setDeadlinePassed(true), Math.max(0, closeTime(deadline) - Date.now()))
    return () => window.clearTimeout(timer)
  }, [deadline])

  const closed = roundState === 'checked' && (deadline === null || deadlinePassed)

  const loadedProblemId = problem?.problemId

  // 문제·언어가 정해진 뒤에 임시 저장 → 마지막 제출 코드 → 기본 템플릿 순으로 불러온다.
  useEffect(() => {
    if (!loadedProblemId) return
    let active = true
    const finish = (next: string) => {
      if (!active) return
      setCode(next)
      setReady(true)
    }
    const draft = draftKey ? localStorage.getItem(draftKey) : null
    if (draft) {
      finish(draft)
      return
    }
    submissionsApi
      .history({ problemId: loadedProblemId, size: 20 })
      .then((data) => {
        const mine = data.content.find((item) => item.language === language)
        return mine ? submissionsApi.detail(mine.submissionId) : null
      })
      .then((detail) => finish(detail?.code ?? templates[language]))
      .catch(() => finish(templates[language]))
    return () => {
      active = false
    }
  }, [loadedProblemId, language, draftKey])

  // 입력할 때만 저장해서 불러오기 전에 빈 값으로 덮어쓰는 일이 없게 한다.
  const editCode = (next: string) => {
    setCode(next)
    if (draftKey) localStorage.setItem(draftKey, next)
  }

  const sections = useMemo(() => (problem ? parseProblemContent(problem.content) : []), [problem])

  const example = useMemo(() => {
    const input = sections.find((section) => section.title.startsWith('예제 입력'))
    const output = sections.find((section) => section.title.startsWith('예제 출력'))
    return input && output ? { input: input.body, output: output.body } : null
  }, [sections])

  useEffect(() => {
    if (!stdinEdited) setStdin(example?.input ?? '')
  }, [example, stdinEdited])

  const runTest = async () => {
    setRunning(true)
    setLines([])
    try {
      const result = await submissionsApi.run({ language, code, stdin })
      const stdout = normalizeOutput(result.stdout ?? '')
      const crashed = result.status === 'CE' || result.status === 'RE' || result.status === 'TLE'
      const compare = example !== null && stdin.trim() === example.input.trim()
      // 예제를 읽을 때 첫 줄의 앞 공백이 지워지므로(#98) 비교할 때도 맨 앞 공백은 무시한다.
      const passed = compare && !crashed && stdout.trimStart() === normalizeOutput(example.output).trimStart()
      const next: RunLine[] = []
      if (result.compileOutput) next.push({ tone: 'danger', text: () => `${t('컴파일 메시지')}\n${result.compileOutput.trim()}` })
      if (result.stderr) next.push({ tone: 'danger', text: () => `${t('표준 에러')}\n${result.stderr.trim()}` })
      if (result.status === 'CE') next.push({ tone: 'danger', text: () => t('컴파일 에러') })
      if (result.status === 'RE') next.push({ tone: 'danger', text: () => t('런타임 에러 (메모리 초과일 수도 있어요)') })
      if (result.status === 'TLE') next.push({ tone: 'danger', text: () => t('시간 초과') })
      if (compare) next.push({ tone: passed ? 'success' : 'danger', text: () => t(passed ? '✓ 예제 1 통과' : '✗ 예제 1 실패') })
      // 컴파일이 안 되면 실행한 적이 없으니 출력을 보여주지 않는다.
      if (result.status !== 'CE') {
        if (compare) next.push({ tone: 'muted', text: () => `${t('입력')}\n${example.input}` })
        next.push({ tone: 'muted', text: () => `${t('출력')}\n${stdout || t('(없음)')}` })
        if (compare && !passed) next.push({ tone: 'muted', text: () => `${t('기대한 출력')}\n${example.output}` })
      }
      const ms = result.timeMs
      if (typeof ms === 'number') next.push({ tone: 'muted', text: () => t('실행 시간 {ms} ms', { ms }) })
      setLines(next)
    } catch (cause) {
      const message = getApiErrorMessage(cause, '서버에 연결하지 못했어요. 잠시 후 다시 실행해 주세요.')
      setLines([{ tone: 'danger', text: () => t(message) }])
    } finally {
      setRunning(false)
    }
  }

  const submit = useCallback(async () => {
    if (!problem || readonly) return
    if (closed) {
      setFailure(null)
      return
    }
    setSubmitting(true)
    setLines([{ tone: 'muted', text: () => t('채점 서버에 코드를 보냈어요') }])
    try {
      const result = await submissionsApi.submit({ problemId: problem.problemId, language, code })
      if (draftKey) localStorage.removeItem(draftKey)
      setFailure(null)
      setLines((previous) => [...previous, { tone: 'success', text: () => t('채점을 마쳤어요') }])
      navigate(`/submissions/${result.submissionId}`, { state: { passedCount: result.passedCount, totalCount: result.totalCount } })
    } catch (cause) {
      const retryable = isRetryableSubmitError(cause)
      const message = getApiErrorMessage(cause, retryable ? '채점 서버가 응답하지 않아요. 잠시 후 다시 시도해 주세요.' : '제출하지 못했어요.')
      setLines((previous) => [...previous, { tone: 'danger', text: () => t(message) }])
      setFailure({ message, retryable })
    } finally {
      setSubmitting(false)
    }
  }, [closed, code, draftKey, language, navigate, problem, readonly])

  // 풀던 중에 다시 불러오기만 실패했으면 보던 문제와 코드를 그대로 둔다.
  if (loadError && problem?.problemId !== id) {
    return (
      <div className="min-h-screen bg-canvas">
        <AppHeader />
        <div className="mx-[20px] mt-[32px] flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card lg:mx-[60px] lg:mt-[40px]" role="status">
          <span aria-hidden="true">💡</span> {t(loadError)}
          <Link to="/problems" className="ml-auto shrink-0 rounded-control bg-brand px-[16px] py-[9px] font-bold text-white">
            {t('문제 목록으로')}
          </Link>
        </div>
      </div>
    )
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-canvas">
        <AppHeader />
        <p className="px-[20px] pt-[32px] lg:px-[60px] lg:pt-[40px] text-[15px] text-muted">{t('문제를 불러오는 중이에요.')}</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas lg:h-screen">
      <AppHeader />
      <SolveTopBar
        problemId={problem.problemId}
        title={problem.title}
        level={toLevel(problem.difficulty)}
        deadline={deadline}
        closed={closed}
        language={language}
      />

      <div className="flex flex-col lg:min-h-0 lg:flex-1 lg:flex-row">
        <section className="w-full shrink-0 border-b border-line bg-surface px-[20px] py-[20px] lg:w-[368px] lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-[28px] lg:py-[26px]">
          <div className="flex flex-col gap-[24px]">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="text-[15px] font-bold text-ink">{sectionLabel(section.title)}</h2>
                {isExampleSection(section.title) ? (
                  <pre className="mt-[10px] overflow-x-auto rounded-control bg-pill px-[16px] py-[14px] font-mono text-[13px] leading-[1.7] text-ink">{section.body}</pre>
                ) : (
                  <p className="mt-[10px] text-[14px] leading-[1.7] whitespace-pre-wrap text-muted">{section.body}</p>
                )}
              </div>
            ))}
            {sections.length === 0 && <p className="text-[14px] text-muted">{t('문제 내용이 아직 없어요.')}</p>}
          </div>
        </section>

        <div className="flex min-w-0 flex-col lg:min-h-0 lg:flex-1">
          <CodeEditor
            // 코드를 불러오면 새로 시작해서 Ctrl+Z로 빈 화면까지 되돌아가지 않게 한다.
            key={ready ? 'ready' : 'loading'}
            fileName={sourceFileName[language]}
            language={language}
            value={code}
            onChange={editCode}
            disabled={submitting || !ready}
          />
          <div className="flex shrink-0 flex-col lg:flex-row">
            <label className="flex flex-col gap-[6px] border-t border-white/8 bg-[#0f1624] px-[24px] py-[12px] lg:w-1/2">
              <span className="font-mono text-[13px] text-[#8b97ad]">{t('직접 입력')}</span>
              <textarea
                value={stdin}
                onChange={(event) => {
                  setStdin(event.target.value)
                  setStdinEdited(true)
                }}
                rows={3}
                spellCheck={false}
                className="resize-none rounded-control bg-[#111827] [color-scheme:dark] lg:flex-1 px-[12px] py-[8px] font-mono text-[13px] text-[#e5ebf5] outline-none"
              />
            </label>
            <RunConsole lines={lines} running={running} />
          </div>

          <div className="flex min-h-[76px] shrink-0 flex-wrap items-center justify-end gap-[12px] border-t border-white/8 bg-[#111827] px-[16px] py-[12px] lg:px-[24px] lg:py-0">
            {readonly && <p className="mr-auto text-[13px] text-[#f2c75c]">{t('일요일에는 제출이 막혀 있어요. 월요일 0시에 다시 열려요.')}</p>}
            {closed && !readonly && <p className="mr-auto text-[13px] text-[#f2c75c]">{t('마감된 문제예요. 테스트 실행만 할 수 있어요.')}</p>}
            <button
              type="button"
              onClick={runTest}
              disabled={running || submitting || readonly}
              className="h-[44px] rounded-control border border-white/15 px-[22px] text-[14px] font-bold text-[#e5ebf5] disabled:opacity-50"
            >
              {running ? t('실행 중') : t('테스트 실행')}
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={submitting || readonly || closed || roundState === 'checking' || !code.trim()}
              className="h-[44px] rounded-control bg-brand px-[26px] text-[14px] font-bold text-white disabled:opacity-50"
            >
              {submitting ? t('제출 중') : readonly || closed ? t('제출 잠김') : t('제출하기')}
            </button>
          </div>
        </div>
      </div>

      {failure && (
        <JudgeFailDialog
          title={failure.retryable ? t('채점을 실행할 수 없어요') : t('제출할 수 없어요')}
          description={t(failure.message)}
          retrying={submitting}
          onEdit={() => setFailure(null)}
          onRetry={failure.retryable ? submit : undefined}
        />
      )}
    </div>
  )
}
