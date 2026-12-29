import type { UserMe } from '../api/types'
import { t, type Message } from './i18n'

const labels: Record<string, Message> = {
  SMART_IOT: '스마트IoT과',
  SW_DEVELOPMENT: '소프트웨어개발과',
  AI: 'AI과',
  MEISTER: '마이스터부',
  DORMITORY: '사감',
  GRADE: '학년부',
  ACADEMIC_AFFAIRS: '교무부',
  PROFESSIONAL_EDUCATION: '전문교육부',
  EMPLOYMENT_CAREER: '취업진로부',
  ADMINISTRATION: '행정실',
}

export function departmentLabel(raw: string): string {
  return labels[raw] ? t(labels[raw]) : raw
}

/** 학생은 "2학년 3반 · AI과", 학년·반이 없는 선생님은 "선생님 · 교무부"로 보여준다. */
export function affiliationLabel({ grade, classNo, department }: Pick<UserMe, 'grade' | 'classNo' | 'department'>): string {
  const position = grade === null || classNo === null ? t('선생님') : t('{grade}학년 {classNo}반', { grade, classNo })
  return `${position} · ${departmentLabel(department)}`
}
