import type { ProblemLevel } from './problem'

export type LevelFilter = '전체' | ProblemLevel
export type SortOption = 'accuracyAsc' | 'accuracyDesc' | 'latest'

export const levelFilters: LevelFilter[] = ['전체', 'Bronze', 'Normal', 'Gold']

export const sortLabels: Record<SortOption, string> = {
  accuracyAsc: '정답률 낮은순',
  accuracyDesc: '정답률 높은순',
  latest: '최신순',
}

export const sortOptions: { value: SortOption; label: string }[] = (Object.keys(sortLabels) as SortOption[]).map((value) => ({ value, label: sortLabels[value] }))

export const levelFilterClass: Record<LevelFilter, string> = {
  전체: 'text-ink',
  Bronze: 'text-bronze',
  Normal: 'text-normal',
  Gold: 'text-gold',
}
