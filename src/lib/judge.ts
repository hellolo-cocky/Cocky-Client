import type { Difficulty, Language } from '../api/types'
import type { ProblemLevel } from './problem'

export const judgeLanguages: { value: Language; label: string; judgeId: number }[] = [
  { value: 'PYTHON', label: 'Python 3', judgeId: 71 },
  { value: 'C', label: 'C (GCC 9.2)', judgeId: 50 },
  { value: 'JAVA', label: 'Java (OpenJDK 13)', judgeId: 62 },
]

export const sourceFileName: Record<Language, string> = {
  PYTHON: 'main.py',
  C: 'main.c',
  JAVA: 'Main.java',
}

export const scoreRule: Record<ProblemLevel, { base: number; ai: number }> = {
  Bronze: { base: 30, ai: 30 },
  Normal: { base: 50, ai: 30 },
  Gold: { base: 70, ai: 30 },
}

export function maxScore(level: ProblemLevel) {
  const rule = scoreRule[level]
  return rule.base + rule.ai
}

export function isLanguage(value: string | null): value is Language {
  return judgeLanguages.some((item) => item.value === value)
}

export function difficultyOrder(difficulty: Difficulty) {
  return difficulty === 'EASY' ? 0 : difficulty === 'NORMAL' ? 1 : 2
}
