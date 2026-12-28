import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { problemsApi, submissionsApi } from '../api/services'
import EmptyResult from '../components/problem/EmptyResult'
import ProblemListRow, { type ProblemListRowItem } from '../components/problem/ProblemListRow'
import ProblemSearchBar from '../components/problem/ProblemSearchBar'
import Button from '../components/ui/Button'
import LevelLabel from '../components/ui/LevelLabel'
import PageHeading from '../components/ui/PageHeading'
import Pagination from '../components/ui/Pagination'
import Pill from '../components/ui/Pill'
import Skeleton from '../components/ui/Skeleton'
import Tabs, { type TabItem } from '../components/ui/Tabs'
import { languageLabel } from '../lib/language'
import { useAuth } from '../auth/useAuth'
import { useOpenProblemIds } from '../hooks/useOpenProblemIds'
import { toLevel } from '../lib/problem'
import { languageFilters, levelFilters, sortLabels, sortOptions, type LanguageFilter, type LevelFilter, type SortOption } from '../lib/problemFilters'
import { rememberProblemList } from '../lib/problemListAddress'
import { verdictLabel } from '../lib/verdict'
import { useLang } from '../hooks/useLang'
import { t, type Message } from '../lib/i18n'
import { formatDateTime } from '../lib/datetime'
import type { ProblemListItem, SubmissionSummary } from '../api/types'

type TabValue = 'recommended' | 'list' | 'recent'

const tabs: TabItem<TabValue>[] = [
  { value: 'list', label: '문제 목록' },
  { value: 'recommended', label: '추천 문제 풀기' },
  { value: 'recent', label: '최근 풀이' },
]

const difficultyParam: Record<Exclude<LevelFilter, '전체'>, string> = {
  Bronze: 'EASY',
  Normal: 'NORMAL',
  Gold: 'HARD',
}

const sortParam: Record<SortOption, string> = {
  accuracyAsc: 'accuracy,asc',
  accuracyDesc: 'accuracy,desc',
  latest: 'createdAt,desc',
  difficulty: 'difficulty',
}

const DEFAULT_SORT: SortOption = 'latest'

type ListQuery = { page: number; keyword: string; level: LevelFilter; language: LanguageFilter; sort: SortOption }

/** 주소의 page는 화면에 보이는 번호와 같게 1부터 센다. */
function readListQuery(params: URLSearchParams): ListQuery {
  const page = Number(params.get('page'))
  return {
    page: Number.isInteger(page) && page > 0 ? page - 1 : 0,
    keyword: params.get('keyword') ?? '',
    level: levelFilters.find((item) => item === params.get('level')) ?? '전체',
    language: languageFilters.find((item) => item === params.get('language')) ?? '전체',
    sort: sortOptions.find((item) => item.value === params.get('sort'))?.value ?? DEFAULT_SORT,
  }
}

function toRow(item: ProblemListItem): ProblemListRowItem {
  return { id: item.problemId, title: item.title, level: toLevel(item.difficulty), tags: item.tags ?? [], language: item.language, accuracy: item.acceptanceRate ?? undefined }
}

function ListSkeleton() {
  return (
    <>
      <Skeleton className="h-[92px] rounded-card" />
      <Skeleton className="h-[92px] rounded-card" />
      <Skeleton className="h-[92px] rounded-card" />
    </>
  )
}

export default function ProblemsPage() {
  const lang = useLang()
  const navigate = useNavigate()
  const { search } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = (tabs.find((item) => item.value === searchParams.get('tab'))?.value ?? 'list') as TabValue

  const [recommended, setRecommended] = useState<ProblemListRowItem[] | null>(null)
  const [problems, setProblems] = useState<ProblemListRowItem[]>([])
  const [totalPages, setTotalPages] = useState(0)
  const [totalCount, setTotalCount] = useState<number | null>(null)
  const { page, keyword, level, language, sort } = readListQuery(searchParams)
  const openProblemIds = useOpenProblemIds()
  const { isAuthenticated } = useAuth()
  const [solvedIds, setSolvedIds] = useState<Set<number>>(new Set())
  const [submissions, setSubmissions] = useState<SubmissionSummary[] | null>(null)
  const [keywordInput, setKeywordInput] = useState(keyword)
  const [error, setError] = useState<Message | ''>('')
  const [loading, setLoading] = useState(true)

  const changeTab = (value: TabValue) => {
    setError('')
    const next = new URLSearchParams(searchParams)
    if (value === 'list') next.delete('tab')
    else next.set('tab', value)
    setSearchParams(next, { replace: true })
  }

  // 검색 조건이 바뀌면 첫 페이지부터 다시 본다.
  const changeList = (changes: Partial<ListQuery>) => {
    const query = { page: 0, keyword, level, language, sort, ...changes }
    const next = new URLSearchParams()
    if (query.page > 0) next.set('page', String(query.page + 1))
    if (query.keyword) next.set('keyword', query.keyword)
    if (query.level !== '전체') next.set('level', query.level)
    if (query.language !== '전체') next.set('language', query.language)
    if (query.sort !== DEFAULT_SORT) next.set('sort', query.sort)
    setSearchParams(next, { replace: true })
  }

  useEffect(() => {
    rememberProblemList(search)
  }, [search])

  // 상단 메뉴처럼 주소만 바뀌어도 검색창이 실제 검색어와 맞게 한다.
  useEffect(() => {
    setKeywordInput(keyword)
  }, [keyword])

  useEffect(() => {
    if (tab !== 'recommended') return
    let active = true
    setRecommended(null)
    problemsApi
      .currentRound()
      .then((round) => {
        if (!active) return
        setRecommended(round.problems.map((item) => ({ id: item.problemId, title: item.title, level: toLevel(item.difficulty), tags: [], language: item.language, accuracy: item.acceptanceRate ?? undefined })))
        setError('')
      })
      .catch((cause) => {
        if (active) setError(getApiErrorMessage(cause, '추천 문제를 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [tab, lang])

  useEffect(() => {
    if (tab !== 'list') return
    let active = true
    setLoading(true)
    problemsApi
      .list({
        page,
        size: 5,
        keyword: keyword || undefined,
        language: language === '전체' ? undefined : language,
        difficulty: level === '전체' ? undefined : difficultyParam[level],
        sort: sortParam[sort],
      })
      .then((data) => {
        if (!active) return
        setProblems(data.content.map(toRow))
        setTotalPages(data.totalPages)
        setTotalCount(data.totalElements ?? (data.totalPages <= 1 ? data.content.length : null))
        setError('')
      })
      .catch((cause) => {
        if (!active) return
        setProblems([])
        setTotalPages(0)
        setTotalCount(null)
        setError(getApiErrorMessage(cause, '문제 목록을 불러오지 못했어요.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [tab, page, keyword, level, language, sort, lang])

  useEffect(() => {
    if (tab !== 'recent') return
    let active = true
    setSubmissions(null)
    submissionsApi
      .history({ size: 10 })
      .then((data) => {
        if (!active) return
        setSubmissions(data.content)
        setError('')
      })
      .catch((cause) => {
        if (active) setError(getApiErrorMessage(cause, '최근 풀이를 불러오지 못했어요.'))
      })
    return () => {
      active = false
    }
  }, [tab, lang])

  // 문제별 가장 최근 제출이 정답이면 해결로 본다. 실패해도 목록은 그대로 보여 준다.
  useEffect(() => {
    if (tab !== 'list' || !isAuthenticated) {
      setSolvedIds(new Set())
      return
    }
    let active = true
    submissionsApi
      .history({ size: 100 })
      .then((data) => {
        if (!active) return
        const latest = new Map<number, SubmissionSummary>()
        for (const item of data.content) {
          const prev = latest.get(item.problemId)
          if (!prev || new Date(item.submittedAt) > new Date(prev.submittedAt)) latest.set(item.problemId, item)
        }
        setSolvedIds(new Set([...latest.values()].filter((item) => item.verdict === 'AC').map((item) => item.problemId)))
      })
      .catch(() => {
        if (active) setSolvedIds(new Set())
      })
    return () => {
      active = false
    }
  }, [tab, isAuthenticated])

  const resetFilters = () => {
    setKeywordInput('')
    changeList({ keyword: '', level: '전체', language: '전체' })
  }

  const levelText = level === '전체' ? '' : `${level} `
  const emptyTitle = keyword ? t("'{keyword}' {level}문제가 없어요", { keyword, level: levelText }) : t('{level}문제가 없어요', { level: levelText })

  return (
    <div className="pt-[8px]">
      <PageHeading
        title={t('문제')}
        actions={
          tab === 'recommended' ? (
            <>
              <Button variant="outline" onClick={() => navigate('/retrospect')}>
                {t('피드백 보기')}
              </Button>
              <Button variant="outline" onClick={() => navigate('/ranking')}>
                {t('랭킹 보기')}
              </Button>
            </>
          ) : undefined
        }
      />

      <Tabs className="mt-[14px]" items={tabs} value={tab} onChange={changeTab} />

      {error && (
        <div className="mt-[20px] flex items-center gap-[10px] rounded-card bg-surface px-[20px] py-[16px] text-[14px] text-muted shadow-card" role="status">
          <span aria-hidden="true">💡</span> {t(error)}
        </div>
      )}

      {tab === 'recommended' && (
        <div className="mt-[22px] flex flex-col gap-[12px]">
          {recommended === null && !error && <ListSkeleton />}
          {recommended?.map((problem) => (
            <ProblemListRow key={problem.id} problem={problem} open />
          ))}
          {recommended?.length === 0 && !error && <EmptyResult title={t('추천할 문제가 아직 없어요')} description={t('이번 회차가 열리면 추천 문제가 올라와요.')} />}
        </div>
      )}

      {tab === 'list' && (
        <>
          <ProblemSearchBar
            keyword={keywordInput}
            onKeywordChange={(value) => {
              setKeywordInput(value)
              if (!value) changeList({ keyword: '' })
            }}
            onSubmit={() => changeList({ keyword: keywordInput.trim() })}
            level={level}
            onLevelChange={(value) => changeList({ level: value })}
            language={language}
            onLanguageChange={(value) => changeList({ language: value })}
            sort={sort}
            onSortChange={(value) => changeList({ sort: value })}
          />

          {keyword && !loading && totalCount !== null && problems.length > 0 && (
            <p className="mt-[20px] text-[14px] font-bold text-ink">
              {t("'{keyword}' 검색 결과 {count}개", { keyword, count: totalCount })}
            </p>
          )}

          <div className="mt-[14px] flex flex-col gap-[12px]">
            {problems.map((problem) => (
              <ProblemListRow key={problem.id} problem={problem} open={openProblemIds?.has(problem.id)} solved={solvedIds.has(problem.id)} />
            ))}
          </div>

          {!loading && problems.length === 0 && !error && (
            <div className="mt-[14px]">
              <EmptyResult title={emptyTitle} description={t('검색어를 바꾸거나 필터를 풀어 보세요.')} actionLabel={t('필터 초기화')} onAction={resetFilters} />
            </div>
          )}

          {problems.length > 0 && (
            <div className="mt-[28px] flex justify-center">
              <Pagination page={page} totalPages={totalPages} onChange={(value) => changeList({ page: value })} />
            </div>
          )}

          <p className="sr-only">{t('정렬 기준')} {t(sortLabels[sort])}</p>
        </>
      )}

      {tab === 'recent' && (
        <div className="mt-[22px] flex flex-col gap-[12px]">
          {submissions === null && !error && <ListSkeleton />}
          {submissions?.map((submission) => (
            <article key={submission.submissionId} className="flex min-h-[92px] w-full items-center gap-[12px] rounded-card bg-surface px-[18px] py-[12px] shadow-card sm:gap-0 sm:px-[28px]">
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-[17px] font-bold text-ink">
                  {t('{id}번 {title}', { id: submission.problemId, title: submission.problemTitle })}
                </h3>
                <div className="mt-[8px] flex flex-wrap items-center gap-[6px]">
                  <Pill tone="brand">{languageLabel(submission.language)}</Pill>
                  <span className="text-[12px] text-subtle">{formatDateTime(submission.submittedAt)}</span>
                </div>
              </div>

              <LevelLabel level={toLevel(submission.difficulty)} className="shrink-0 text-center sm:w-[120px]" />

              <div className="hidden w-[120px] shrink-0 lg:block">
                <span className="block text-[12px] font-medium text-subtle">{t('결과')}</span>
                <strong className="text-[17px] font-bold text-ink">{verdictLabel(submission.verdict)}</strong>
              </div>

              <div className="flex shrink-0 flex-col gap-[6px] sm:flex-row sm:gap-[8px]">
                <Link
                  to={`/submissions/${submission.submissionId}`}
                  className="h-[34px] w-[84px] rounded-control border border-line text-center text-[14px] leading-[32px] font-bold text-ink sm:h-[38px] sm:leading-[36px]"
                >
                  {t('결과 보기')}
                </Link>
                <Link
                  to={`/problems/${submission.problemId}`}
                  className="h-[34px] w-[84px] rounded-control bg-brand text-center text-[14px] leading-[34px] font-bold text-white sm:h-[38px] sm:w-[72px] sm:leading-[38px]"
                >
                  {t('다시')}
                </Link>
              </div>
            </article>
          ))}
          {submissions?.length === 0 && !error && <EmptyResult title={t('아직 제출한 문제가 없어요')} description={t('추천 문제부터 하나씩 풀어 보세요.')} />}
        </div>
      )}
    </div>
  )
}
