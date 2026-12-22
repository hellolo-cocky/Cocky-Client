import { useCallback, useEffect, useMemo, useState } from 'react'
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
import SolvingPanel, { type SolvingProblem, type SubmissionView } from '../components/home/SolvingPanel'
import { useSundayMode } from '../hooks/useSundayMode'
import { toLevel } from '../lib/problem'
import { countStreakDays } from '../lib/streak'
import { weekdayCounts } from '../lib/weekdays'

const languageLabel: Record<string, string> = { PYTHON: 'Python', C: 'C', JAVA: 'Java' }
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

  const [round, setRound] = useState<RoundProblems | null>(null)
  const [problems, setProblems] = useState<ProblemListItem[]>([])
  const [submissions, setSubmissions] = useState<SubmissionSummary[]>([])
  const [weekly, setWeekly] = useState<PeriodFeedback | null>(null)
  const [weeklyError, setWeeklyError] = useState('')
  const [rankings, setRankings] = useState<RankingEntry[]>([])
  const [myRanking, setMyRanking] = useState<RankingEntry | null>(null)

  const [keyword, setKeyword] = useState('')
  const [appliedKeyword, setAppliedKeyword] = useState('')
  const [level, setLevel] = useState<LevelFilter>('전체')
  const [popularFirst, setPopularFirst] = useState(false)

  const [code, setCode] = useState(defaultCode)
  const [submission, setSubmission] = useState<SubmissionView | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const loadRecord = useCallback(async (isActive: () => boolean = () => true) => {
    // 총평은 최대 120초 걸려서 기록 표시를 막지 않도록 따로 처리한다.
    const historyDone = submissionsApi.history({ size: 100 })
      .then((history) => isActive() && setSubmissions(history.content))
      .catch(() => isActive() && setSubmissions([]))
    void learningApi.periodicFeedback('WEEKLY')
      .then((feedback) => {
        if (!isActive()) return
        setWeekly(feedback)
        setWeeklyError('')
      })
      .catch((cause) => {
        if (!isActive()) return
        setWeekly(null)
        setWeeklyError(getApiErrorMessage(cause, '총평을 불러오지 못했어요.'))
      })
    await historyDone
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      setRound(null)
      setSubmissions([])
      setWeekly(null)
      setWeeklyError('')
      return
    }
    let active = true
    problemsApi.currentRound().then((result) => active && setRound(result)).catch(() => active && setRound(null))
    void loadRecord(() => active)
    return () => {
      active = false
    }
  }, [isAuthenticated, loadRecord])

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
        setMyRanking(result.rankings.find((entry) => entry.userId === user.id) ?? null)
      })
      .catch(() => {
        if (!active) return
        setRankings([])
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

  const tagsByProblemId = useMemo(() => {
    const map = new Map<number, string[]>()
    for (const problem of problems) map.set(problem.problemId, problem.tags)
    return map
  }, [problems])

  const recommended = useMemo(
    () =>
      (round?.problems ?? []).slice(0, 4).map((problem) => ({
        id: problem.problemId,
        title: problem.title,
        level: toLevel(problem.difficulty),
        tags: tagsByProblemId.get(problem.problemId) ?? [languageLabel[problem.language] ?? problem.language],
      })),
    [round, tagsByProblemId],
  )

  const latestSubmission = submissions[0]

  const solvingProblem = useMemo<SolvingProblem | null>(() => {
    if (!latestSubmission) return null
    return {
      id: latestSubmission.problemId,
      title: latestSubmission.problemTitle,
      level: toLevel(latestSubmission.difficulty),
      description: `${languageLabel[latestSubmission.language] ?? latestSubmission.language}로 마지막에 제출한 문제예요.`,
    }
  }, [latestSubmission])

  const shownSubmission = useMemo<SubmissionView | null>(() => {
    if (submission) return submission
    if (!latestSubmission) return null
    return { verdict: latestSubmission.verdict, score: latestSubmission.score }
  }, [latestSubmission, submission])

  const weeklySolved = useMemo(() => {
    const solved = new Set<number>()
    for (const item of submissions) {
      if (item.verdict === 'AC') solved.add(item.problemId)
    }
    return solved.size
  }, [submissions])
  const roundSize = round?.problems.length ?? 0
  const progressPercent = roundSize === 0 ? 0 : Math.min(100, Math.round((weeklySolved / roundSize) * 100))
  const streakDays = useMemo(() => countStreakDays(submissions.map((item) => item.submittedAt)), [submissions])
  const weekdays = useMemo(() => weekdayCounts(submissions.map((item) => item.submittedAt)), [submissions])
  const rankLabel = myRanking ? `전체 ${myRanking.rank}위` : '랭킹 집계 중'

  useEffect(() => {
    if (!latestSubmission) {
      setCode(defaultCode)
      return
    }
    let active = true
    submissionsApi
      .detail(latestSubmission.submissionId)
      .then((detail) => active && setCode(detail.code || defaultCode))
      .catch(() => active && setCode(defaultCode))
    return () => {
      active = false
    }
  }, [latestSubmission])

  const handleSubmit = useCallback(async () => {
    if (!solvingProblem || !latestSubmission) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const result = await submissionsApi.submit({ problemId: solvingProblem.id, language: latestSubmission.language, code })
      setSubmission({ verdict: result.verdict, score: result.score, passedCount: result.passedCount, totalCount: result.totalCount })
      await loadRecord()
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, '제출하지 못했습니다.'))
      setSubmission(null)
    } finally {
      setSubmitting(false)
    }
  }, [code, latestSubmission, loadRecord, solvingProblem])

  if (isSunday) return <Navigate to="/sunday" replace />

  return (
    <div className="flex flex-col pb-[60px]">
      <HomeHero
        rankings={rankings}
        myRanking={myRanking}
        weekdays={weekdays}
        lastFeedback={weekly?.aiSummary || weeklyError || null}
      />

      <div className="mt-[20px]">
        <HomeInfoStrip
          items={[
            { title: '오늘 추천', description: `${roundSize}문제 준비됨` },
            { title: '이번 주 풀이', description: `${weeklySolved}문제 완료` },
            { title: '진행률', description: `이번 주 ${progressPercent}%` },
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
              어제 푼 유형과 겹치지 않게 섞었어요.
            </>
          }
          link={{ label: '전체 문제 보기', to: '/problems' }}
        >
          {recommended.length ? (
            <div className="flex flex-wrap gap-[16px]">
              {recommended.map((problem) => (
                <RecommendedCard key={problem.id} problem={problem} />
              ))}
            </div>
          ) : (
            <p className="rounded-card bg-surface px-[28px] py-[32px] text-[15px] text-muted shadow-card">
              {isAuthenticated ? '이번 회차에 준비된 추천 문제가 없어요.' : '로그인하면 오늘의 추천 문제를 볼 수 있어요.'}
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
            {problems.length ? (
              problems.map((problem) => (
                <ProblemRow
                  key={problem.problemId}
                  problem={{ id: problem.problemId, title: problem.title, level: toLevel(problem.difficulty), tags: problem.tags }}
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
            problem={solvingProblem}
            submission={shownSubmission}
            error={submitError}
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
            weeklySolved={weeklySolved}
            progressPercent={progressPercent}
            streakDays={streakDays}
            difficulty={toSegments(weekly?.difficultyStats, difficultySegments)}
            languages={toSegments(weekly?.languageStats, languageSegments)}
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
