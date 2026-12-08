import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'
import { getApiErrorMessage } from '../api/client'
import { learningApi, problemsApi, submissionsApi } from '../api/services'
import type { SubmissionResult } from '../api/types'
import { useAuth } from '../auth/useAuth'

type Problem = {
  number: string
  title: string
  tags: string[]
  level: 'Bronze' | 'Normal' | 'Gold'
  language?: string
}

const levels = ['전체', 'Bronze', 'Normal', 'Gold'] as const

export default function HomePage() {
  const navigate = useNavigate()
  const { user, isAuthenticated, refresh } = useAuth()
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<(typeof levels)[number]>('전체')
  const [sortPopular, setSortPopular] = useState(false)
  const [problems, setProblems] = useState<Problem[]>([])
  const [problemError, setProblemError] = useState('')
  const [profileError, setProfileError] = useState('')
  const [code, setCode] = useState('import sys\na, b = map(int, input().split())\nprint(a + b)')
  const [inlineSubmission, setInlineSubmission] = useState<SubmissionResult | null>(null)
  const [inlineError, setInlineError] = useState('')
  const [activeProblemId, setActiveProblemId] = useState(1001)

  useEffect(() => {
    if (!isAuthenticated) {
      setProblems([])
      return
    }
    let active = true
    const difficulty = level === 'Bronze' ? 'EASY' : level === 'Normal' ? 'NORMAL' : level === 'Gold' ? 'HARD' : undefined
    problemsApi
      .list({ page: 0, size: 20, difficulty, keyword: query.trim() || undefined, sort: sortPopular ? 'POPULAR' : 'LATEST' })
      .then((result) => {
        if (!active) return
        setProblems(
          result.content.map((item) => ({
            number: String(item.problemId),
            title: item.title,
            tags: item.tags || [],
            language: item.language,
            level: item.difficulty === 'EASY' ? 'Bronze' : item.difficulty === 'HARD' ? 'Gold' : 'Normal',
          })),
        )
        setProblemError('')
      })
      .catch((error) => {
        if (active) setProblemError(getApiErrorMessage(error, '문제 목록을 불러오지 못했습니다.'))
      })
    return () => {
      active = false
    }
  }, [isAuthenticated, level, query, sortPopular])

  useEffect(() => {
    const firstProblem = problems[0]
    if (firstProblem) setActiveProblemId((current) => (current === 1001 ? Number(firstProblem.number) : current))
  }, [problems])

  const submitHomeCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setInlineError('')
    try {
      setInlineSubmission(await submissionsApi.submit({ problemId: activeProblemId, language: 'PYTHON', code }))
    } catch (error) {
      setInlineError(getApiErrorMessage(error, '제출하지 못했습니다.'))
    }
  }

  const toggleAnonymous = async () => {
    if (!user) return
    setProfileError('')
    try {
      await learningApi.setAnonymous(!user.isAnonymousDefault)
      await refresh()
    } catch (error) {
      setProfileError(getApiErrorMessage(error, '익명 설정을 변경하지 못했습니다.'))
    }
  }

  return (
    <div className="home-page" id="home">
      <section className="hero-row" aria-label="홈 소개">
        <div className="hero-card">
          <div className="eyebrow">오늘도 한 문제, 콕키와 함께</div>
          <h1>코딩 문제를 풀고 실력을 키워보세요.</h1>
          <p>문제 탐색부터 풀이까지 한 번에 이어집니다.</p>
        </div>

        <aside className="profile-column">
          <section className="profile-card" aria-label="내 프로필">
            <h2>내 프로필</h2>
            <strong>{user ? `안녕하세요! ${user.name} 님` : '로그인 후 이용할 수 있어요'}</strong>
            <span>{user ? `${user.grade}학년 ${user.classNo}반 · ${user.department}` : '학생 계정으로 로그인해주세요'}</span>
            {user && (
              <button className="anonymous-toggle" type="button" onClick={toggleAnonymous}>
                {user.isAnonymousDefault ? '랭킹 익명 해제' : '랭킹에서 익명으로'}
              </button>
            )}
            {profileError && (
              <p className="profile-error" role="alert">
                {profileError}
              </p>
            )}
          </section>
        </aside>
      </section>

      <section className="problem-section" id="problems">
        <div className="section-heading">
          <h2>Problem</h2>
          <span className="section-caption">내 수준에 맞는 문제를 찾아보세요</span>
        </div>
        <div className="filter-bar">
          <form className="search-form" onSubmit={(event) => event.preventDefault()} role="search">
            <input aria-label="문제 검색" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="문제 제목, 태그, 번호로 검색" />
            <button className="primary-button search-button" type="submit">
              검색
            </button>
          </form>
          <div className="level-filters" aria-label="난이도 필터">
            {levels.map((item) => (
              <button key={item} className={level === item ? 'level-option selected' : 'level-option'} type="button" aria-pressed={level === item} onClick={() => setLevel(item)}>
                {item}
              </button>
            ))}
          </div>
          <button className="sort-button" type="button" onClick={() => setSortPopular((value) => !value)}>
            {sortPopular ? '인기순' : '최신순'}
          </button>
        </div>
        <div className="problem-grid" aria-live="polite">
          {!isAuthenticated ? (
            <p className="empty-state">문제 목록을 보려면 먼저 로그인해주세요.</p>
          ) : problemError ? (
            <p className="empty-state" role="alert">
              {problemError}
            </p>
          ) : problems.length ? (
            problems.map((problem) => (
              <article
                className="problem-card"
                key={problem.number}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/problems/${problem.number}`)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    navigate(`/problems/${problem.number}`)
                  }
                }}
              >
                <div className="problem-main">
                  <h3>
                    {problem.number}번 {problem.title}
                  </h3>
                  <div className="tag-list">
                    {problem.tags.map((tag) => (
                      <span className="tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="problem-meta">
                  <span className={`rank ${problem.level.toLowerCase()}`}>{problem.level}</span>
                </div>
              </article>
            ))
          ) : (
            <p className="empty-state">검색 조건에 맞는 문제가 없습니다.</p>
          )}
        </div>
      </section>

      <section className="active-section" id="active-problem">
        <div className="active-grid">
          <form className="editor-card" onSubmit={submitHomeCode}>
            <label htmlFor="solution-code">Python</label>
            <textarea
              id="solution-code"
              className="code-editor"
              value={code}
              onChange={(event) => {
                setCode(event.target.value)
                setInlineSubmission(null)
              }}
              spellCheck={false}
            />
            <button className="editor-submit" type="submit">
              제출하기
            </button>
          </form>
          <section className="result-card" aria-live="polite">
            <h3>제출 결과</h3>
            <span className="accepted-badge">{inlineSubmission?.verdict ?? '—'}</span>
            <p className="result-footnote">
              {inlineError || (inlineSubmission ? `${inlineSubmission.passedCount}/${inlineSubmission.totalCount} 테스트 케이스 통과` : '아직 제출 기록이 없습니다.')}
            </p>
          </section>
        </div>
      </section>
    </div>
  )
}
