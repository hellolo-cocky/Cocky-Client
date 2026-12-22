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
import { toLevel } from '../lib/problem'
import { pickRecommended } from '../lib/recommend'
import { isNoOpenRound } from '../lib/round'
import { WEEKLY_GOAL, startOfWeek } from '../lib/schedule'
import { countStreakDays } from '../lib/streak'
import { weekdayCounts } from '../lib/weekdays'

const languageLabel: Record<string, string> = { PYTHON: 'Python', C: 'C', JAVA: 'Java' }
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
  const [submitError, setSubmitError] = useState('')

  const submissions = loadedSubmissions ?? noSubmissions

  const loadSubmissions = useCallback(async (isActive: () => boolean = () => true) => {
    const content = await submissionsApi
      .history({ size: 100 })
      .then((history) => history.content)
      .catch(() => [])
    if (isActive()) setSubmissions(content)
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
  }, [isAuthenticated, loadSubmissions])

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
  }, [isAuthenticated, weeklyVersion])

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
  }, [appliedKeyword, isAuthenticated, level, popularFirst])

  const solvedIds = useMemo(() => new Set(submissions.filter((item) => item.verdict === 'AC').map((item) => item.problemId)), [submissions])

  const recommended = useMemo(
    () =>
      pickRecommended(round?.problems ?? [], solvedIds).map((problem) => ({
        id: problem.problemId,
        title: problem.title,
        level: toLevel(problem.difficulty),
        tags: [languageLabel[problem.language] ?? problem.language],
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
      description: `마지막 제출 언어: ${languageLabel[latestSubmission.language] ?? latestSubmission.language}`,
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
  const rankLabel = rankings === undefined ? null : myRanking ? `전체 ${myRanking.rank}위` : rankingFailed ? '—' : '이번 주 기록 없음'

  useEffect(() => {
    if (submissionsLoading) return
    if (!latestSubmission) {
      setCode(defaultCode)
      setCodeReady(true)
      return
    }
    // 방금 여기서 제출한 코드는 이미 편집기에 있다. 다시 불러오면 그 사이 입력한 내용을 덮어쓴다.
    if (latestSubmission.submissionId === submittedIdRef.current) return
    let active = true
    submissionsApi
      .detail(latestSubmission.submissionId)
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
  }, [latestSubmission, submissionsLoading])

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
        lastFeedback={weekly === undefined ? '불러오는 중이에요' : weekly?.aiSummary || null}
      />

      <div className="mt-[20px]">
        <HomeInfoStrip
          items={[
            { title: '오늘 추천', description: recommendLoading ? null : allSolved ? '모두 풀었어요' : `${recommended.length}문제 준비됨` },
            { title: '이번 주 풀이', description: submissionsLoading ? null : `${weeklySolved}문제 완료` },
            { title: '진행률', description: submissionsLoading ? null : `이번 주 ${progressPercent}%` },
            { title: '내 랭킹', description: rankLabel },
          ]}
        />
      </div>

      <div className="mt-[120px] flex flex-col gap-[140px]">
        <HomeSection
          title="오늘의 추천 문제"
          description={
            <>
              오늘 풀기 좋은 문제 4개를 골랐어요.
              <br />
              아직 안 푼 문제를 언어와 난이도별로 섞었어요.
            </>
          }
          link={{ label: '전체 문제 보기', to: '/problems' }}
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
              {!isAuthenticated ? '로그인하면 오늘의 추천 문제를 볼 수 있어요.' : allSolved ? '오늘 문제를 모두 풀었어요.' : '이번 회차에 준비된 추천 문제가 없어요.'}
            </p>
          )}
        </HomeSection>

        <HomeSection
          title="문제 찾기"
          description={
            <>
              제목, 태그, 번호로 찾고
              <br />
              난이도와 정답률로 걸러보세요.
            </>
          }
          link={{ label: '문제 목록으로', to: '/problems' }}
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
                {isAuthenticated ? '조건에 맞는 문제가 없어요.' : '로그인하면 문제를 찾아볼 수 있어요.'}
              </p>
            )}
          </div>
        </HomeSection>

        <HomeSection
          title="지금 풀고 있는 문제"
          description={
            <>
              하던 문제를 이어서 풀고
              <br />
              바로 제출 결과를 확인해요.
            </>
          }
        >
          <SolvingPanel
            loading={submissionsLoading || !codeReady}
            problem={solvingProblem}
            submission={shownSubmission}
            error={submitError}
            language={languageLabel[latestSubmission?.language ?? 'PYTHON']}
            closed={solvingClosed}
            code={code}
            onCodeChange={setCode}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        </HomeSection>

        <HomeSection
          title="내 기록"
          description={
            <>
              이번 주에 푼 문제와
              <br />
              난이도·언어 비율을 한눈에 봐요.
            </>
          }
        >
          <RecordPanel
            name={user?.name ?? '로그인이 필요해요'}
            affiliation={user ? `${user.grade}학년 ${user.classNo}반 · ${departmentLabel(user.department)}` : '학생 계정으로 로그인해주세요'}
            rankLabel={rankLabel}
            weeklySolved={submissionsLoading ? null : weeklySolved}
            progressPercent={submissionsLoading ? null : progressPercent}
            streakDays={submissionsLoading ? null : streakDays}
            difficulty={weekly === undefined ? null : toSegments(weekly?.difficultyStats, difficultySegments)}
            languages={weekly === undefined ? null : toSegments(weekly?.languageStats, languageSegments)}
          />
        </HomeSection>

        <HomeSection
          title="더 둘러보기"
          description={
            <>
              학습 로드맵과 랭킹으로
              <br />
              다음 목표를 정해 보세요.
            </>
          }
        >
          <ExploreCards />
        </HomeSection>
      </div>
    </div>
  )
}
