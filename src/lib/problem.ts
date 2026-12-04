import type { Difficulty } from '../api/types'

export type ProblemLevel = 'Bronze' | 'Normal' | 'Gold'

export function toLevel(difficulty?: Difficulty | string): ProblemLevel {
  if (difficulty === 'EASY') return 'Bronze'
  if (difficulty === 'HARD') return 'Gold'
  return 'Normal'
}
