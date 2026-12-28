import clsx from 'clsx'
import type { FormEvent } from 'react'
import Dropdown from '../ui/Dropdown'
import { t, type Message } from '../../lib/i18n'
import type { ProblemLevel } from '../../lib/problem'

export type HomeSort = 'POPULAR' | 'LATEST'

const homeSortOptions: { value: HomeSort; label: Message }[] = [
  { value: 'POPULAR', label: '인기순' },
  { value: 'LATEST', label: '최신순' },
]

export type LevelFilter = '전체' | ProblemLevel

const levelFilters: LevelFilter[] = ['전체', 'Bronze', 'Normal', 'Gold']

const filterClass: Record<LevelFilter, string> = {
  전체: 'text-ink',
  Bronze: 'text-bronze',
  Normal: 'text-normal',
  Gold: 'text-gold',
}

type SearchFilterCardProps = {
  keyword: string
  onKeywordChange: (keyword: string) => void
  onSubmit: () => void
  level: LevelFilter
  onLevelChange: (level: LevelFilter) => void
  sort: HomeSort
  onSortChange: (sort: HomeSort) => void
}

export default function SearchFilterCard({ keyword, onKeywordChange, onSubmit, level, onLevelChange, sort, onSortChange }: SearchFilterCardProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form className="w-full rounded-card bg-surface px-[18px] py-[20px] shadow-card sm:px-[24px] sm:py-[24px] xl:h-[132px]" onSubmit={handleSubmit} role="search">
      <div className="flex h-[44px] items-center rounded-control bg-pill pr-[8px] pl-[16px] focus-within:ring-2 focus-within:ring-brand/40">
        <span className="text-[18px] font-bold text-subtle" aria-hidden="true">
          ⌕
        </span>
        <input
          className="ml-[12px] h-full flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-subtle"
          placeholder={t('문제 제목, 번호로 검색')}
          aria-label={t('문제 검색')}
          value={keyword}
          onChange={(event) => onKeywordChange(event.target.value)}
        />
        <button type="submit" className="h-[32px] w-[68px] rounded-chip bg-ink text-[13px] font-bold text-white">
          {t('검색')}
        </button>
      </div>

      <div className="mt-[16px] flex flex-wrap items-center gap-y-[10px]">
        <div className="flex flex-wrap gap-[9px]">
          {levelFilters.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={item === level}
              onClick={() => onLevelChange(item)}
              className={clsx('rounded-full px-[16px] py-[7px] text-[13px] font-bold', item === level ? 'bg-ink text-white' : clsx('bg-pill', filterClass[item]))}
            >
              {item === '전체' ? t(item) : item}
            </button>
          ))}
        </div>
        <Dropdown className="ml-auto" label={t('정렬 기준')} value={sort} options={homeSortOptions.map((option) => ({ ...option, label: t(option.label) }))} onChange={onSortChange} />
      </div>
    </form>
  )
}
