import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { learningApi, problemsApi, rankingsApi, submissionsApi } from '../api/services'
import type { PeriodFeedback, ProblemListItem, RankingEntry, RoundProblems, SubmissionSummary } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { departmentLabel } from '../lib/department'
import ExploreCards from '../components/home/ExploreCards'
import HomeHero from '../components/home/HomeHero'
import HomeInfoStrip from '../components/home/HomeInfoStrip'
import HomeSection from '../components/home/HomeSection'
import ProblemRow from '../components/home/ProblemRow'
import RecommendedCard from '../components/home/RecommendedCard'
import RecordPanel, { type RatioSegment } from '../components/home/RecordPanel'
import SearchFilterCard, { type LevelFilter } from '../components/home/SearchFilterCard'
import Skeleton from '../components/ui/Skeleton'
import SolvingPanel, { type SolvingProblem, type SubmissionView } from '../components/home/SolvingPanel'
import { useSundayMode } from '../hooks/useSundayMode'
import { languageLabel } from '../lib/language'
import { toLevel } from '../lib/problem'
import { pickRecommended } from '../lib/recommend'
import { isNoOpenRound } from '../lib/round'
import { WEEKLY_GOAL, startOfWeek } from '../lib/schedule'
import { countStreakDays } from '../lib/streak'
import { weekdayCounts } from '../lib/weekdays'
import { useLang } from '../hooks/useLang'
import { t, type Message } from '../lib/i18n'

const noSubmissions: SubmissionSummary[] = []
const defaultCode = 'import sys\na, b = map(int, input().split())\nprint(a + b)'

function difficultyFilter(level: LevelFilter) {
  if (level === 'Bronze') return 'EASY'
  if (level === 'Normal') return 'NORMAL'
  if (level === 'Gold') return 'HARD'
  return undefined
}

function toSegments(stats: Record<string, number> | undefined, order: { key: string; label: string; color: string }[]) {
  return order.map<RatioSegment>(({ key, label, color }) => ({ label, value: stats?.[key] ?? stats?.[label] ?? 0, color }))
}

const difficultySegments = [
  { key: 'EASY', label: 'Bronze', color: '#a3734a' },
  { key: 'NORMAL', label: 'Normal', color: '#6b87bd' },
  { key: 'HARD', label: 'Gold', color: '#d9a342' },
]

const languageSegments = [
  { key: 'PYTHON', label: 'Python', color: '#3873d9' },
  { key: 'C', label: 'C', color: '#738cad' },
  { key: 'JAVA', label: 'Java', color: '#e57333' },
]

export default function HomePage() {
  const lang = useLang()
  const { user, isAuthenticated } = useAuth()
  const isSunday = useSundayMode(isAuthenticated)

  // undefined는 아직 불러오는 중, null은 데이터가 없거나 실패한 상태다.
  const [round, setRound] = useState<RoundProblems | null>()
  const [noOpenRound, setNoOpenRound] = useState(false)
  const [problems, setProblems] = useState<ProblemListItem[]>()
  const [loadedSubmissions, setSubmissions] = useState<SubmissionSummary[]>()
  const [weekly, setWeekly] = useState<PeriodFeedback | null>()
  const [weeklyVersion, setWeeklyVersion] = useState(0)
  const [rankings, setRankings] = useState<RankingEntry[]>()
  const [rankingFailed, setRankingFailed] = useState(false)
  const [myRanking, setMyRanking] = useState<RankingEntry | null>(null)

  const [keyword, setKeyword] = useState('')
  const [appliedKeyword, setAppliedKeyword] = useState('')
  const [level, setLevel] = useState<LevelFilter>('전체')
  const [popularFirst, setPopularFirst] = useState(false)

  const [code, setCode] = useState(defaultCode)
  const [codeReady, setCodeReady] = useState(false)
  const submittedIdRef = useRef<number | null>(null)
  const [submission, setSubmission] = useState<SubmissionView | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<Message | ''>('')

  const submissions = loadedSubmissions ?? noSubmissions

  const loadSubmissions = useCallback(async (isActive: () => boolean = () => true) => {
    const content = await submissionsApi
      .history({ size: 100 })
      .then((history) => history.content)
      .catch(() => null)
    // 다시 불러오지 못하면 있던 기록을 남긴다. 비우면 편집기의 코드도 기본 코드로 바뀐다.
    if (isActive()) setSubmissions((previous) => content ?? previous ?? [])
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      setRound(null)
      setSubmissions([])
      return
    }
    let active = true
    problemsApi
      .currentRound()
      .then((result) => active && setRound(result))
      .catch((error) => {
        if (!active) return
        setRound(null)
        setNoOpenRound(isNoOpenRound(error))
      })
    void loadSubmissions(() => active)
    return () => {
      active = false
    }
  }, [isAuthenticated, loadSubmissions, lang])

  // AI 총평은 응답이 오래 걸려서 제출 기록과 따로 불러온다.
  useEffect(() => {
    if (!isAuthenticated) {
      setWeekly(null)
      return
    }
    let active = true
    learningApi.periodicFeedback('WEEKLY').then((result) => active && setWeekly(result)).catch(() => active && setWeekly(null))
    return () => {
      active = false
    }
  }, [isAuthenticated, weeklyVersion, lang])

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setRankings([])
      setMyRanking(null)
      return
    }
    let active = true
    rankingsApi
      .list('WEEKLY')
      .then((result) => {
        if (!active) return
        setRankings(result.rankings)
        setRankingFailed(false)
        setMyRanking(result.rankings.find((entry) => entry.userId === user.id) ?? null)
      })
      .catch(() => {
        if (!active) return
        setRankings([])
        setRankingFailed(true)
        setMyRanking(null)
      })
    return () => {
      active = false
    }
  }, [isAuthenticated, user])

  useEffect(() => {
    if (!isAuthenticated) {
      setProblems([])
      return
    }
    let active = true
    problemsApi
      .list({ page: 0, size: 4, keyword: appliedKeyword || undefined, difficulty: difficultyFilter(level), sort: popularFirst ? 'POPULAR' : 'LATEST' })
      .then((result) => active && setProblems(result.content))
      .catch(() => active && setProblems([]))
    return () => {
      active = false
    }
  }, [appliedKeyword, isAuthenticated, level, popularFirst, lang])

  const solvedIds = useMemo(() => new Set(submissions.filter((item) => item.verdict === 'AC').map((item) => item.problemId)), [submissions])

  const recommended = useMemo(
    () =>
      pickRecommended(round?.problems ?? [], solvedIds).map((problem) => ({
        id: problem.problemId,
        title: problem.title,
        level: toLevel(problem.difficulty),
        tags: [languageLabel(problem.language)],
        accuracy: problem.acceptanceRate ?? undefined,
      })),
    [round, solvedIds],
  )

  const latestSubmission = submissions[0]

  const solvingProblem = useMemo<SolvingProblem | null>(() => {
    if (!latestSubmission) return null
    return {
      id: latestSubmission.problemId,
      title: latestSubmission.problemTitle,
      level: toLevel(latestSubmission.difficulty),
      language: languageLabel(latestSubmission.language),
    }
  }, [latestSubmission])

  // 회차를 확인하지 못했으면 마감으로 보지 않는다.
  const solvingClosed = solvingProblem !== null && (noOpenRound || (round ? !round.problems.some((item) => item.problemId === solvingProblem.id) : false))

  const shownSubmission = useMemo<SubmissionView | null>(() => {
    if (submission) return submission
    if (!latestSubmission) return null
    return { verdict: latestSubmission.verdict, score: latestSubmission.score }
  }, [latestSubmission, submission])

  const weeklySolved = useMemo(() => {
    const weekStart = startOfWeek(new Date())
    const solved = new Set<number>()
    for (const item of submissions) {
      if (item.verdict === 'AC' && new Date(item.submittedAt) >= weekStart) solved.add(item.problemId)
    }
    return solved.size
  }, [submissions])
  const progressPercent = Math.min(100, Math.round((weeklySolved / WEEKLY_GOAL) * 100))
  const streakDays = useMemo(() => countStreakDays(submissions.map((item) => item.submittedAt)), [submissions])
  const weekdays = useMemo(() => weekdayCounts(submissions.map((item) => item.submittedAt)), [submissions])
  const submissionsLoading = loadedSubmissions === undefined
  const recommendLoading = round === undefined || submissionsLoading
  const allSolved = (round?.problems.length ?? 0) > 0 && recommended.length === 0
  const rankLabel = rankings === undefined ? null : myRanking ? t('전체 {rank}위', { rank: myRanking.rank }) : rankingFailed ? '—' : t('이번 주 기록 없음')

  // 언어를 바꿔 목록을 다시 불러와도 같은 제출이면 편집기의 코드를 덮어쓰지 않는다.
  const latestSubmissionId = latestSubmission?.submissionId

  useEffect(() => {
    if (submissionsLoading) return
    if (!latestSubmissionId) {
      setCode(defaultCode)
      setCodeReady(true)
      return
    }
    // 방금 여기서 제출한 코드는 이미 편집기에 있다. 다시 불러오면 그 사이 입력한 내용을 덮어쓴다.
    if (latestSubmissionId === submittedIdRef.current) return
    let active = true
    submissionsApi
      .detail(latestSubmissionId)
      .then((detail) => detail.code || defaultCode)
      .catch(() => defaultCode)
      .then((loadedCode) => {
        if (!active) return
        setCode(loadedCode)
        setCodeReady(true)
      })
    return () => {
      active = false
    }
  }, [latestSubmissionId, submissionsLoading])

  const handleSubmit = useCallback(async () => {
    if (!solvingProblem || !latestSubmission) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const result = await submissionsApi.submit({ problemId: solvingProblem.id, language: latestSubmission.language, code })
      setSubmission({ verdict: result.verdict, score: result.score, passedCount: result.passedCount, totalCount: result.totalCount })
      submittedIdRef.current = result.submissionId
      setWeeklyVersion((version) => version + 1)
      await loadSubmissions()
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, '제출하지 못했습니다.'))
      setSubmission(null)
    } finally {
      setSubmitting(false)
    }
  }, [code, latestSubmission, loadSubmissions, solvingProblem])

  if (isSunday) return <Navigate to="/sunday" replace />

  return (
    <div className="flex flex-col pb-[60px]">
      <HomeHero
        rankings={rankings ?? []}
        myRanking={myRanking}
        weekdays={weekdays}
        lastFeedback={weekly === undefined ? t('불러오는 중이에요') : weekly?.aiSummary || null}
      />

      <div className="mt-[20px]">
        <HomeInfoStrip
          items={[
            { title: t('오늘 추천'), description: recommendLoading ? null : allSolved ? t('모두 풀었어요') : t('{count}문제 준비됨', { count: recommended.length }) },
            { title: t('이번 주 풀이'), description: submissionsLoading ? null : t('{count}문제 완료', { count: weeklySolved }) },
            { title: t('진행률'), description: submissionsLoading ? null : t('이번 주 {percent}%', { percent: progressPercent }) },
            { title: t('내 랭킹'), description: rankLabel },
          ]}
        />
      </div>

      <div className="mt-[120px] flex flex-col gap-[140px]">
        <HomeSection
          title={t('오늘의 추천 문제')}
          description={
            <>
              {t('오늘 풀기 좋은 문제 4개를 골랐어요.')}
              <br />
              {t('아직 안 푼 문제를 언어와 난이도별로 섞었어요.')}
            </>
          }
          link={{ label: t('전체 문제 보기'), to: '/problems' }}
        >
          {recommendLoading ? (
            <div className="flex flex-wrap gap-[16px]">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-[176px] w-full rounded-card sm:w-[calc(50%-8px)]" />
              ))}
            </div>
          ) : recommended.length ? (
            <div className="flex flex-wrap gap-[16px]">
              {recommended.map((problem) => (
                <RecommendedCard key={problem.id} problem={problem} />
              ))}
            </div>
          ) : (
            <p className="rounded-card bg-surface px-[28px] py-[32px] text-[15px] text-muted shadow-card">
              {!isAuthenticated ? t('로그인하면 오늘의 추천 문제를 볼 수 있어요.') : allSolved ? t('오늘 문제를 모두 풀었어요.') : t('이번 회차에 준비된 추천 문제가 없어요.')}
            </p>
          )}
        </HomeSection>

        <HomeSection
          title={t('문제 찾기')}
          link={{ label: t('문제 목록으로'), to: '/problems' }}
        >
          <SearchFilterCard
            keyword={keyword}
            onKeywordChange={setKeyword}
            onSubmit={() => setAppliedKeyword(keyword.trim())}
            level={level}
            onLevelChange={setLevel}
            sort={popularFirst ? 'POPULAR' : 'LATEST'}
            onSortChange={(value) => setPopularFirst(value === 'POPULAR')}
          />
          <div className="mt-[16px] flex flex-col gap-[12px]">
            {problems === undefined ? (
              Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-[84px] w-full rounded-card" />)
            ) : problems.length ? (
              problems.map((problem) => (
                <ProblemRow
                  key={problem.problemId}
                  problem={{ id: problem.problemId, title: problem.title, level: toLevel(problem.difficulty), tags: problem.tags, accuracy: problem.acceptanceRate ?? undefined }}
                />
              ))
            ) : (
              <p className="rounded-card bg-surface px-[28px] py-[32px] text-[15px] text-muted shadow-card">
                {isAuthenticated ? t('조건에 맞는 문제가 없어요.') : t('로그인하면 문제를 찾아볼 수 있어요.')}
              </p>
            )}
          </div>
        </HomeSection>

        <HomeSection
          title={t('지금 풀고 있는 문제')}
          description={
            <>
              {t('하던 문제를 이어서 풀고')}
              <br />
              {t('바로 제출 결과를 확인해요.')}
            </>
          }
        >
          <SolvingPanel
            loading={submissionsLoading || !codeReady}
            problem={solvingProblem}
            submission={shownSubmission}
            error={submitError}
            language={languageLabel(latestSubmission?.language ?? 'PYTHON')}
            closed={solvingClosed}
            code={code}
            onCodeChange={setCode}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        </HomeSection>

        <HomeSection
          title={t('내 기록')}
          description={
            <>
              {t('이번 주에 푼 문제와')}
              <br />
              {t('난이도·언어 비율을 한눈에 봐요.')}
            </>
          }
        >
          <RecordPanel
            name={user?.name ?? t('로그인이 필요해요')}
            affiliation={user ? `${t('{grade}학년 {classNo}반', { grade: user.grade, classNo: user.classNo })} · ${departmentLabel(user.department)}` : t('학생 계정으로 로그인해주세요')}
            rankLabel={rankLabel}
            weeklySolved={submissionsLoading ? null : weeklySolved}
            progressPercent={submissionsLoading ? null : progressPercent}
            streakDays={submissionsLoading ? null : streakDays}
            difficulty={weekly === undefined ? null : toSegments(weekly?.difficultyStats, difficultySegments)}
            languages={weekly === undefined ? null : toSegments(weekly?.languageStats, languageSegments)}
          />
        </HomeSection>

        <HomeSection
          title={t('더 둘러보기')}
          description={
            <>
              {t('출제 일정과 랭킹으로')}
              <br />
              {t('다음 목표를 정해 보세요.')}
            </>
          }
        >
          <ExploreCards />
        </HomeSection>
      </div>
    </div>
  )
}
