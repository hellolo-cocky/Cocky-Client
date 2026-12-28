import clsx from 'clsx'
import type { FormEvent } from 'react'
import Dropdown from '../ui/Dropdown'
import { levelFilterClass, languageFilters, levelFilters, sortOptions, type LanguageFilter, type LevelFilter, type SortOption } from '../../lib/problemFilters'
import { languageLabel } from '../../lib/language'
import { t } from '../../lib/i18n'

type ProblemSearchBarProps = {
  keyword: string
  onKeywordChange: (keyword: string) => void
  onSubmit: () => void
  level: LevelFilter
  onLevelChange: (level: LevelFilter) => void
  language: LanguageFilter
  onLanguageChange: (language: LanguageFilter) => void
  sort: SortOption
  onSortChange: (sort: SortOption) => void
}

export default function ProblemSearchBar({ keyword, onKeywordChange, onSubmit, level, onLevelChange, language, onLanguageChange, sort, onSortChange }: ProblemSearchBarProps) {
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
          placeholder={t('문제 제목, 번호로 검색')}
          aria-label={t('문제 검색')}
          value={keyword}
          onChange={(event) => onKeywordChange(event.target.value)}
        />
        {keyword && (
          <button type="button" className="text-[15px] text-subtle" onClick={() => onKeywordChange('')} aria-label={t('검색어 지우기')}>
            ✕
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-[6px] sm:gap-[9px]">
        {levelFilters.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === level}
            onClick={() => onLevelChange(item)}
            className={clsx('rounded-full px-[14px] py-[7px] text-[13px] leading-[16px] font-bold whitespace-nowrap sm:px-[16px]', item === level ? 'bg-ink text-white' : clsx('bg-pill', levelFilterClass[item]))}
          >
            {item === '전체' ? t(item) : item}
          </button>
        ))}
      </div>

      <Dropdown className="xl:ml-auto" label={t('언어')} value={language} options={languageFilters.map((value) => ({ value, label: value === '전체' ? t('전체 언어') : languageLabel(value) }))} onChange={onLanguageChange} />

      <Dropdown
        className="ml-auto xl:ml-0"
        label={t('정렬 기준')}
        value={sort}
        options={sortOptions.map((option) => ({ ...option, label: t(option.label) }))}
        onChange={onSortChange}
      />

      <button type="submit" className="sr-only">
        {t('검색')}
      </button>
    </form>
  )
}
