import type { ProblemLevel } from './problem'

export type LevelFilter = '전체' | ProblemLevel
export type SortOption = 'accuracyAsc' | 'accuracyDesc' | 'latest' | 'difficulty'
export type LanguageFilter = '전체' | 'PYTHON' | 'C' | 'JAVA'

export const levelFilters: LevelFilter[] = ['전체', 'Bronze', 'Normal', 'Gold']

export const sortLabels: Record<SortOption, string> = {
  accuracyAsc: '정답률 낮은순',
  accuracyDesc: '정답률 높은순',
  latest: '최신순',
  difficulty: '난이도순',
}

export const sortOptions: { value: SortOption; label: string }[] = (Object.keys(sortLabels) as SortOption[]).map((value) => ({ value, label: sortLabels[value] }))

export const languageFilters: LanguageFilter[] = ['전체', 'PYTHON', 'C', 'JAVA']

export const languageFilterOptions: { value: LanguageFilter; label: string }[] = [
  { value: '전체', label: '전체 언어' },
  { value: 'PYTHON', label: 'Python' },
  { value: 'C', label: 'C' },
  { value: 'JAVA', label: 'Java' },
]

export const levelFilterClass: Record<LevelFilter, string> = {
  전체: 'text-ink',
  Bronze: 'text-bronze',
  Normal: 'text-normal',
  Gold: 'text-gold',
}
