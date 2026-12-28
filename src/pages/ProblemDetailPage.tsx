import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { learningApi, problemsApi, submissionsApi } from '../api/services'
import ExampleBlock from '../components/problem/ExampleBlock'
import LevelPill from '../components/ui/LevelPill'
import Pagination from '../components/ui/Pagination'
import Pill from '../components/ui/Pill'
import Skeleton from '../components/ui/Skeleton'
import Tabs, { type TabItem } from '../components/ui/Tabs'
import { languageLabel } from '../lib/language'
import { problemListAddress } from '../lib/problemListAddress'
import { toLevel } from '../lib/problem'
import { isExampleSection, parseProblemContent, sectionLabel } from '../lib/problemContent'
import { verdictLabel } from '../lib/verdict'
import { closeTime } from '../lib/closeTime'
import { isNoOpenRound } from '../lib/round'
import { formatRoundMoment } from '../lib/schedule'
import { useLang } from '../hooks/useLang'
import { locale, t, type Message } from '../lib/i18n'
import { formatDateTime } from '../lib/datetime'
import type { CurrentRound, Language, ProblemDetail, SubmissionSummary } from '../api/types'

type DetailTab = 'problem' | 'submissions'

const detailTabs: TabItem<DetailTab>[] = [
  { value: 'problem', label: '문제' },
  { value: 'submissions', label: '제출 현황' },
]

const SUBMISSION_PAGE_SIZE = 10

const languages: { value: Language; label: string }[] = [
  { value: 'PYTHON', label: 'Python' },
  { value: 'C', label: 'C' },
  { value: 'JAVA', label: 'Java' },
]

export default function ProblemDetailPage() {
  const { problemId } = useParams()
  const navigate = useNavigate()
  const [problem, setProblem] = useState<ProblemDetail | null>(null)
  const [round, setRound] = useState<CurrentRound | null>(null)
  const [inCurrentRound, setInCurrentRound] = useState(false)
  const [roundChecked, setRoundChecked] = useState(false)
  const [submissions, setSubmissions] = useState<SubmissionSummary[] | null>(null)
  const [submissionPage, setSubmissionPage] = useState(0)
  const [submissionTotalPages, setSubmissionTotalPages] = useState(0)
  const [submissionError, setSubmissionError] = useState<Message | ''>('')
  const [language, setLanguage] = useState<Language>('PYTHON')
  const [tab, setTab] = useState<DetailTab>('problem')
  const [error, setError] = useState<Message | ''>('')

  const lang = useLang()

  const id = Number(problemId)

  useEffect(() => {
    if (!problemId || !Number.isInteger(id) || id <= 0) {
      setError('존재하지 않는 문제예요.')
      return
    }

    let active = true
    setError('')
    setProblem(null)
    problemsApi
      .detail(id)
      .then((detail) => {
        if (!active) return
        setProblem(detail)
        setLanguage(detail.language)
      })
      .catch((cause) => {
        if (active) setError(getApiErrorMessage(cause, '문제를 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [id, problemId, lang])

  useEffect(() => {
    if (!Number.isInteger(id)) return
    let active = true
    setTab('problem')
    setSubmissionPage(0)
    setInCurrentRound(false)
    setRoundChecked(false)
    Promise.all([learningApi.currentRound(), problemsApi.currentRound()])
      .then(([current, roundProblems]) => {
        if (!active) return
        setRound(current)
        setInCurrentRound(roundProblems.problems.some((item) => item.problemId === id))
        setRoundChecked(true)
      })
      .catch((cause) => {
        if (active && isNoOpenRound(cause)) setRoundChecked(true)
      })
    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    if (tab !== 'submissions' || !Number.isInteger(id)) return
    let active = true
    setSubmissionError('')
    setSubmissions(null)
    submissionsApi
      .history({ problemId: id, page: submissionPage, size: SUBMISSION_PAGE_SIZE })
      .then((data) => {
        if (!active) return
        setSubmissions(data.content)
        setSubmissionTotalPages(data.totalPages)
      })
      .catch((cause) => {
        if (!active) return
        setSubmissions([])
        setSubmissionTotalPages(0)
        setSubmissionError(getApiErrorMessage(cause, '제출 기록을 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [tab, id, submissionPage])

  const sections = useMemo(() => (problem ? parseProblemContent(problem.content) : []), [problem])

  const body = useMemo(() => {
    const nodes: { kind: 'text' | 'examples'; items: { title: string; body: string }[] }[] = []
    for (let index = 0; index < sections.length; index += 1) {
      const section = sections[index]
      if (!isExampleSection(section.title)) {
        nodes.push({ kind: 'text', items: [section] })
        continue
      }
      const next = sections[index + 1]
      if (next && isExampleSection(next.title)) {
        nodes.push({ kind: 'examples', items: [section, next] })
        index += 1
      } else {
        nodes.push({ kind: 'examples', items: [section] })
      }
    }
    return nodes
  }, [sections])

  if (error) {
    return (
      <div className="mt-[40px] flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card" role="status">
        <span aria-hidden="true">💡</span> {t(error)}
        <Link to="/problems" className="ml-auto shrink-0 rounded-control bg-brand px-[16px] py-[9px] font-bold text-white">
          {t('문제 목록으로')}
        </Link>
      </div>
    )
  }

  if (!problem) return <p className="pt-[40px] text-[15px] text-muted">{t('문제를 불러오는 중이에요.')}</p>

  const open = inCurrentRound && round !== null && Date.now() < closeTime(round.closeAt)

  const stats = [
    { label: t('시간 제한'), value: problem.timeLimitMs === undefined ? '—' : t('{seconds}초', { seconds: problem.timeLimitMs / 1000 }) },
    { label: t('메모리 제한'), value: problem.memoryLimitMb === undefined ? '—' : `${problem.memoryLimitMb} MB` },
    {
      label: t('정답률'),
      value: problem.acceptanceRate === undefined || problem.acceptanceRate === null ? '—' : `${problem.acceptanceRate.toFixed(1)}%`,
      hint: problem.attemptedUserCount === undefined ? undefined : t('{accepted}/{attempted}명', { accepted: problem.acceptedUserCount ?? 0, attempted: problem.attemptedUserCount }),
    },
    { label: t('제출'), value: problem.submissionCount === undefined ? '—' : problem.submissionCount.toLocaleString(locale()) },
  ]

  return (
    <div>
      <Link to={problemListAddress()} className="text-[14px] font-semibold text-muted">
        {t('‹ 문제 목록')}
      </Link>

      <div className="mt-[14px] flex flex-col gap-[20px] xl:flex-row xl:items-start xl:gap-[56px]">
        <div className="min-w-0">
          <LevelPill level={toLevel(problem.difficulty)} />
          <h1 className="mt-[15px] text-[32px] leading-[39px] font-bold text-ink">
            {t('{id}번 {title}', { id: problem.problemId, title: problem.title })}
          </h1>
          <div className="mt-[14px] flex flex-wrap gap-[6px]">
            {(problem.tags ?? []).map((tag) => (
              <Pill key={tag}>{tag}</Pill>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-x-[28px] gap-y-[12px] whitespace-nowrap xl:ml-auto xl:gap-x-[56px] xl:pt-[26px]">
          {stats.map((stat) => (
            <div key={stat.label}>
              <span className="block text-[12px] font-medium text-subtle">{stat.label}</span>
              <strong className="text-[18px] font-bold text-ink">{stat.value}</strong>
              {stat.hint && <span className="mt-[2px] block text-[12px] text-subtle">{stat.hint}</span>}
            </div>
          ))}
        </div>
      </div>

      <Tabs className="mt-[24px]" items={detailTabs} value={tab} onChange={setTab} />

      <div className="mt-[18px] flex flex-col gap-[16px] xl:flex-row xl:items-start">
        <section className="min-h-[640px] min-w-0 flex-1 rounded-card bg-surface px-[20px] py-[24px] sm:px-[30px] sm:py-[30px] shadow-card">
          {tab === 'problem' ? (
            <div className="flex flex-col gap-[30px]">
              {body.map((node, index) =>
                node.kind === 'text' ? (
                  <div key={`${node.items[0].title}-${index}`}>
                    <h2 className="text-[17px] font-bold text-ink">{sectionLabel(node.items[0].title)}</h2>
                    <p className="mt-[12px] text-[15px] leading-[1.8] whitespace-pre-wrap text-ink">{node.items[0].body}</p>
                  </div>
                ) : (
                  <div key={`${node.items[0].title}-${index}`} className="grid grid-cols-1 gap-[20px] sm:grid-cols-2">
                    {node.items.map((item) => (
                      <ExampleBlock key={item.title} title={sectionLabel(item.title)} body={item.body} />
                    ))}
                  </div>
                ),
              )}
              {body.length === 0 && <p className="text-[15px] text-muted">{t('문제 내용이 아직 없어요.')}</p>}
            </div>
          ) : (
            <div className="flex flex-col gap-[12px]">
              {submissionError && (
                <div className="flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card" role="status">
                  <span aria-hidden="true">💡</span> {t(submissionError)}
                </div>
              )}
              {submissions === null && !submissionError && <Skeleton className="h-[48px]" />}
              {submissions?.map((submission) => (
                <Link
                  key={submission.submissionId}
                  to={`/submissions/${submission.submissionId}`}
                  className="flex items-center rounded-control bg-pill px-[18px] py-[14px] hover:bg-line"
                >
                  <span className="text-[14px] font-bold text-ink">{verdictLabel(submission.verdict)}</span>
                  <span className="ml-[14px] text-[13px] text-muted">{languageLabel(submission.language)}</span>
                  <span className="ml-auto text-[13px] text-subtle">{formatDateTime(submission.submittedAt)}</span>
                  <span className="ml-[12px] text-[14px] text-muted" aria-hidden="true">
                    ›
                  </span>
                </Link>
              ))}
              {submissions?.length === 0 && !submissionError && <p className="text-[15px] text-muted">{t('아직 이 문제에 제출한 기록이 없어요.')}</p>}
              {submissionTotalPages > 1 && (
                <div className="mt-[10px] flex justify-center">
                  <Pagination page={submissionPage} totalPages={submissionTotalPages} onChange={setSubmissionPage} />
                </div>
              )}
            </div>
          )}
        </section>

        <aside className="w-full rounded-card xl:w-[424px] xl:shrink-0 bg-surface px-[28px] py-[28px] shadow-card">
          <h2 className="text-[16px] font-bold text-ink">{t('언어')}</h2>
          <div className="mt-[16px]">
            <span className="rounded-full border border-brand bg-brand-soft px-[20px] py-[9px] text-[14px] font-bold text-brand">
              {languages.find((item) => item.value === language)?.label ?? language}
            </span>
          </div>

          <div className="mt-[24px] border-t border-line pt-[20px]">
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-muted">{t('공개')}</span>
              <strong className="font-bold text-ink">{inCurrentRound && round ? formatRoundMoment(round.openAt) : '—'}</strong>
            </div>
            <div className="mt-[12px] flex items-center justify-between text-[14px]">
              <span className="text-muted">{t('마감')}</span>
              <strong className="font-bold text-ink">{inCurrentRound && round ? formatRoundMoment(round.closeAt) : '—'}</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/problems/${problem.problemId}/solve`)}
            className="mt-[24px] h-[56px] w-full rounded-control bg-brand text-[16px] font-bold text-white"
          >
            {t('풀이 시작')}
          </button>
          {roundChecked && (
            <p className={`mt-[14px] text-center text-[13px] ${open ? 'text-subtle' : 'font-semibold text-danger'}`}>
              {open ? t('풀이를 시작하면 마감까지 다시 들어올 수 있어요.') : t('마감된 문제예요. 테스트 실행만 할 수 있어요.')}
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}
