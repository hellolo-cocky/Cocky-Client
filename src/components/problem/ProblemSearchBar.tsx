import clsx from 'clsx'
import type { FormEvent } from 'react'
import { levelFilterClass, levelFilters, sortLabels, type LevelFilter, type SortOption } from '../../lib/problemFilters'

type ProblemSearchBarProps = {
  keyword: string
  onKeywordChange: (keyword: string) => void
  onSubmit: () => void
  level: LevelFilter
  onLevelChange: (level: LevelFilter) => void
  sort: SortOption
  onSortChange: (sort: SortOption) => void
}

export default function ProblemSearchBar({ keyword, onKeywordChange, onSubmit, level, onLevelChange, sort, onSortChange }: ProblemSearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form className="flex w-full flex-wrap items-center gap-[16px] rounded-card bg-surface px-[20px] py-[16px] shadow-card xl:h-[76px] xl:flex-nowrap xl:gap-[24px] xl:py-0" onSubmit={handleSubmit} role="search">
      <div className="flex h-[44px] w-full items-center rounded-control border border-line px-[14px] focus-within:border-brand xl:w-[520px]">
        <span className="text-[16px] text-subtle" aria-hidden="true">
          ⌕
        </span>
        <input
          className="ml-[10px] h-full flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-subtle"
          placeholder="문제 제목, 태그, 번호로 검색"
          aria-label="문제 검색"
          value={keyword}
          onChange={(event) => onKeywordChange(event.target.value)}
        />
        {keyword && (
          <button type="button" className="text-[15px] text-subtle" onClick={() => onKeywordChange('')} aria-label="검색어 지우기">
            ✕
          </button>
        )}
      </div>

      <div className="flex gap-[9px]">
        {levelFilters.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === level}
            onClick={() => onLevelChange(item)}
            className={clsx('rounded-full px-[16px] py-[7px] text-[13px] leading-[16px] font-bold', item === level ? 'bg-ink text-white' : clsx('bg-pill', levelFilterClass[item]))}
          >
            {item}
          </button>
        ))}
      </div>

      <label className="ml-auto flex items-center rounded-full bg-pill px-[14px] py-[8px] text-[13px] font-bold text-ink">
        <span className="sr-only">정렬 기준</span>
        <select className="bg-transparent outline-none" value={sort} onChange={(event) => onSortChange(event.target.value as SortOption)}>
          {Object.entries(sortLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <button type="submit" className="sr-only">
        검색
      </button>
    </form>
  )
}
