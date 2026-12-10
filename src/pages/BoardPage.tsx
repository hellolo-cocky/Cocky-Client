import clsx from 'clsx'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getApiErrorMessage } from '../api/client'
import { boardApi } from '../api/services'
import PageHeading from '../components/ui/PageHeading'
import Tabs, { type TabItem } from '../components/ui/Tabs'
import { relativeTime } from '../lib/time'
import type { BoardCategory, BoardPost } from '../api/types'

type FilterValue = 'ALL' | BoardCategory

const tabs: TabItem<FilterValue>[] = [
  { value: 'ALL', label: '전체' },
  { value: 'QUESTION', label: '질문' },
  { value: 'INFO', label: '정보' },
  { value: 'NOTICE', label: '공지' },
]

const categoryLabel: Record<BoardCategory, string> = {
  QUESTION: '질문',
  INFO: '정보',
  NOTICE: '공지',
}

const categoryClass: Record<BoardCategory, string> = {
  QUESTION: 'bg-brand-soft text-brand',
  INFO: 'bg-success-soft text-success',
  NOTICE: 'bg-[#fdf3dd] text-[#a07a1d]',
}

function isCategory(value: string | null): value is BoardCategory {
  return value === 'QUESTION' || value === 'INFO' || value === 'NOTICE'
}

export default function BoardPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const filter: FilterValue = isCategory(categoryParam) ? categoryParam : 'ALL'

  const [posts, setPosts] = useState<BoardPost[]>([])
  const [popular, setPopular] = useState<BoardPost[]>([])
  const [keywordInput, setKeywordInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const now = useMemo(() => new Date(), [])

  useEffect(() => {
    let active = true
    setLoading(true)
    boardApi
      .list({ category: filter === 'ALL' ? undefined : filter, keyword: keyword || undefined, page: 0, size: 10 })
      .then((data) => {
        if (!active) return
        setPosts(data.content)
        setError('')
      })
      .catch((cause) => {
        if (!active) return
        setPosts([])
        setError(getApiErrorMessage(cause, '게시글을 불러오지 못했어요.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [filter, keyword])

  useEffect(() => {
    let active = true
    boardApi
      .popular()
      .then((data) => {
        if (active) setPopular(data)
      })
      .catch(() => {
        if (active) setPopular([])
      })
    return () => {
      active = false
    }
  }, [])

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setKeyword(keywordInput.trim())
  }

  return (
    <div className="pt-[8px]">
      <PageHeading title="게시판" description="문제 풀이 질문과 팁을 나눠요." />

      <div className="mt-[14px] flex flex-col gap-[12px] sm:flex-row sm:items-center sm:gap-[24px]">
        <Tabs items={tabs} value={filter} onChange={(value) => setSearchParams(value === 'ALL' ? {} : { category: value }, { replace: true })} />

        <form className="flex h-[44px] w-full max-w-[400px] items-center rounded-control bg-surface px-[16px] shadow-card focus-within:ring-2 focus-within:ring-brand/40" onSubmit={search} role="search">
          <span className="text-[16px] text-subtle" aria-hidden="true">
            ⌕
          </span>
          <input
            className="ml-[10px] h-full flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-subtle"
            placeholder="제목, 내용으로 검색"
            aria-label="게시글 검색"
            value={keywordInput}
            onChange={(event) => {
              setKeywordInput(event.target.value)
              if (!event.target.value) setKeyword('')
            }}
          />
          <button type="submit" className="sr-only">
            검색
          </button>
        </form>
      </div>

      {error && (
        <p className="mt-[20px] text-[14px] text-danger" role="alert">
          {error}
        </p>
      )}

      <div className="mt-[20px] flex flex-col gap-[16px] xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-[12px]">
          {posts.map((post) => (
            <article key={post.postId} className="rounded-card bg-surface px-[26px] py-[22px] shadow-card">
              <div className="flex items-start">
                <span className={clsx('rounded-chip px-[10px] py-[4px] text-[12px] font-bold', categoryClass[post.category])}>{categoryLabel[post.category]}</span>
                <h2 className="ml-[14px] text-[17px] font-bold text-ink">{post.title}</h2>
                <span className="ml-auto text-[13px] text-subtle">
                  {post.authorName} · {relativeTime(post.createdAt, now)}
                </span>
              </div>
              <div className="mt-[14px] flex items-end">
                <p className="truncate text-[14px] text-muted">{post.summary}</p>
                <span className="ml-auto shrink-0 text-[13px] text-subtle">
                  댓글 {post.commentCount} · 조회 {post.viewCount}
                </span>
              </div>
            </article>
          ))}

          {!loading && posts.length === 0 && !error && (
            <div className="flex min-h-[260px] items-center justify-center rounded-card bg-surface text-[15px] text-muted shadow-card">
              {keyword ? `'${keyword}' 검색 결과가 없어요.` : '아직 올라온 글이 없어요.'}
            </div>
          )}
        </div>

        <aside className="w-full rounded-card xl:w-[404px] xl:shrink-0 bg-surface px-[28px] py-[26px] shadow-card">
          <h2 className="text-[15px] font-bold text-ink">이번 주 인기 글</h2>
          <ol className="mt-[18px] flex flex-col gap-[16px]">
            {popular.slice(0, 3).map((post, index) => (
              <li key={post.postId} className="flex items-center gap-[14px]">
                <span className="text-[14px] font-bold text-brand">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-ink">{post.title}</span>
                <span className="shrink-0 text-[13px] text-subtle">조회 {post.viewCount}</span>
              </li>
            ))}
            {popular.length === 0 && <li className="text-[14px] text-muted">아직 인기 글이 없어요.</li>}
          </ol>

          <button type="button" disabled title="글쓰기는 준비 중이에요" className="mt-[26px] h-[50px] w-full rounded-control bg-brand text-[15px] font-bold text-white disabled:opacity-55">
            글쓰기
          </button>
        </aside>
      </div>
    </div>
  )
}
