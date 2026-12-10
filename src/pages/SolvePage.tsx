import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { learningApi, problemsApi, submissionsApi } from '../api/services'
import AppHeader from '../components/layout/AppHeader'
import CodeEditor from '../components/solve/CodeEditor'
import JudgeFailDialog from '../components/solve/JudgeFailDialog'
import RunConsole, { type RunLine } from '../components/solve/RunConsole'
import SolveTopBar from '../components/solve/SolveTopBar'
import { isLanguage, sourceFileName } from '../lib/judge'
import { toLevel } from '../lib/problem'
import { isExampleSection, parseProblemContent } from '../lib/problemContent'
import type { Language, ProblemDetail } from '../api/types'

const templates: Record<Language, string> = {
  PYTHON: 'import sys\ninput = sys.stdin.readline\n\n',
  C: '#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n',
  JAVA: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n    }\n}\n',
}

export default function SolvePage() {
  const { problemId } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [problem, setProblem] = useState<ProblemDetail | null>(null)
  const [deadline, setDeadline] = useState<string | null>(null)
  const [language, setLanguage] = useState<Language>(() => {
    const requested = searchParams.get('language')
    return isLanguage(requested) ? requested : 'PYTHON'
  })
  const [code, setCode] = useState('')
  const seededCodeRef = useRef('')
  const [lines, setLines] = useState<RunLine[]>([])
  const [running, setRunning] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [loadError, setLoadError] = useState('')
  const [readonly, setReadonly] = useState(false)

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
        if (!searchParams.get('language')) setLanguage(detail.language)
      })
      .catch((cause) => {
        if (active) setLoadError(getApiErrorMessage(cause, '문제를 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [id, problemId, searchParams])

  useEffect(() => {
    if (!Number.isInteger(id)) return
    let active = true
    Promise.all([learningApi.currentRound(), problemsApi.currentRound()])
      .then(([current, roundProblems]) => {
        if (!active) return
        setDeadline(roundProblems.problems.some((item) => item.problemId === id) ? current.closeAt : null)
        setReadonly(current.isSunday)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [id])

  const seedCode = useCallback((next: string) => {
    setCode((previous) => {
      if (previous.trim() && previous !== seededCodeRef.current) return previous
      seededCodeRef.current = next
      return next
    })
  }, [])

  useEffect(() => {
    if (!Number.isInteger(id)) return
    let active = true
    submissionsApi
      .history({ problemId: id, size: 20 })
      .then((data) => {
        const mine = data.content.find((item) => item.language === language)
        if (!mine) return null
        return submissionsApi.detail(mine.submissionId)
      })
      .then((detail) => {
        if (active) seedCode(detail?.code ?? templates[language])
      })
      .catch(() => {
        if (active) seedCode(templates[language])
      })
    return () => {
      active = false
    }
  }, [id, language, seedCode])

  const sections = useMemo(() => (problem ? parseProblemContent(problem.content) : []), [problem])

  const example = useMemo(() => {
    const input = sections.find((section) => section.title.startsWith('예제 입력'))
    const output = sections.find((section) => section.title.startsWith('예제 출력'))
    return input && output ? { input: input.body, output: output.body } : null
  }, [sections])

  const runTest = async () => {
    if (!example) {
      setLines([{ tone: 'muted', text: '예제가 없어 테스트를 실행할 수 없어요.' }])
      return
    }
    setRunning(true)
    setLines([])
    try {
      const result = await submissionsApi.run({ language, code, stdin: example.input })
      const stdout = result.stdout?.trim() ?? ''
      const passed = stdout === example.output.trim()
      const next: RunLine[] = []
      if (result.compileOutput) next.push({ tone: 'danger', text: `컴파일 메시지 ${result.compileOutput.trim()}` })
      if (result.stderr) next.push({ tone: 'danger', text: `표준 에러 ${result.stderr.trim()}` })
      next.push({
        tone: passed ? 'success' : 'danger',
        text: `${passed ? '✓' : '✗'} 예제 1 ${passed ? '통과' : '실패'}   입력 ${example.input.replace(/\n/g, ' ')} → 출력 ${stdout || '(없음)'}`,
      })
      if (!passed) next.push({ tone: 'muted', text: `기대한 출력 ${example.output.replace(/\n/g, ' ')}` })
      if (typeof result.timeMs === 'number') next.push({ tone: 'muted', text: `실행 시간 ${result.timeMs} ms` })
      setLines(next)
    } catch (cause) {
      setLines([{ tone: 'danger', text: getApiErrorMessage(cause, '코드를 실행하지 못했어요.') }])
    } finally {
      setRunning(false)
    }
  }

  const submit = useCallback(async () => {
    if (!problem || readonly) return
    setSubmitting(true)
    setLines([{ tone: 'muted', text: '채점 서버에 코드를 보냈어요' }])
    try {
      const result = await submissionsApi.submit({ problemId: problem.problemId, language, code })
      setFailure(null)
      setLines((previous) => [...previous, { tone: 'success', text: '채점을 마쳤어요' }])
      navigate(`/submissions/${result.submissionId}`)
    } catch (cause) {
      const message = getApiErrorMessage(cause, '채점 서버가 응답하지 않아요.')
      setLines((previous) => [...previous, { tone: 'danger', text: message }])
      setFailure(`${message}\n잠시 후 다시 제출해 주세요.`)
    } finally {
      setSubmitting(false)
    }
  }, [code, language, navigate, problem, readonly])

  if (loadError) {
    return (
      <div className="min-h-screen bg-canvas">
        <AppHeader />
        <p className="px-[20px] pt-[32px] lg:px-[60px] lg:pt-[40px] text-[15px] text-danger" role="alert">
          {loadError}
        </p>
      </div>
    )
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-canvas">
        <AppHeader />
        <p className="px-[20px] pt-[32px] lg:px-[60px] lg:pt-[40px] text-[15px] text-muted">문제를 불러오는 중이에요.</p>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col bg-canvas">
      <AppHeader />
      <SolveTopBar
        problemId={problem.problemId}
        title={problem.title}
        level={toLevel(problem.difficulty)}
        deadline={deadline}
        language={language}
        onLanguageChange={setLanguage}
      />

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section className="max-h-[40vh] w-full shrink-0 overflow-y-auto border-b border-line bg-surface px-[20px] py-[20px] lg:max-h-none lg:w-[368px] lg:border-r lg:border-b-0 lg:px-[28px] lg:py-[26px]">
          <div className="flex flex-col gap-[24px]">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="text-[15px] font-bold text-ink">{section.title}</h2>
                {isExampleSection(section.title) ? (
                  <pre className="mt-[10px] rounded-control bg-pill px-[16px] py-[14px] font-mono text-[13px] leading-[1.7] text-ink">{section.body}</pre>
                ) : (
                  <p className="mt-[10px] text-[14px] leading-[1.7] whitespace-pre-wrap text-muted">{section.body}</p>
                )}
              </div>
            ))}
            {sections.length === 0 && <p className="text-[14px] text-muted">문제 내용이 아직 없어요.</p>}
          </div>
        </section>

        <div className="flex min-h-0 flex-1 flex-col">
          <CodeEditor fileName={sourceFileName[language]} value={code} onChange={setCode} disabled={submitting} />
          <RunConsole lines={lines} running={running} />

          <div className="flex min-h-[76px] shrink-0 flex-wrap items-center justify-end gap-[12px] border-t border-white/8 bg-[#111827] px-[16px] py-[12px] lg:px-[24px] lg:py-0">
            {readonly && <p className="mr-auto text-[13px] text-[#f2c75c]">일요일에는 제출이 막혀 있어요. 월요일 0시에 다시 열려요.</p>}
            <button
              type="button"
              onClick={runTest}
              disabled={running || submitting || readonly}
              className="h-[44px] rounded-control border border-white/15 px-[22px] text-[14px] font-bold text-[#e5ebf5] disabled:opacity-50"
            >
              {running ? '실행 중' : '테스트 실행'}
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={submitting || readonly || !code.trim()}
              className="h-[44px] rounded-control bg-brand px-[26px] text-[14px] font-bold text-white disabled:opacity-50"
            >
              {submitting ? '제출 중' : readonly ? '제출 잠김' : '제출하기'}
            </button>
          </div>
        </div>
      </div>

      {failure && <JudgeFailDialog title="채점을 실행할 수 없어요" description={failure} retrying={submitting} onEdit={() => setFailure(null)} onRetry={submit} />}
    </div>
  )
}
