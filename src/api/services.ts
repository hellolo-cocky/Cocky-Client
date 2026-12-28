import { api, LONG_TIMEOUT, tokenStore } from './client'
import type {
  AnonymousResult, BestScore, CodeRunResult, CurrentRound, FeedbackPeriod, PeriodFeedback, ProblemDetail, ProblemPage,
  RankingList, RankingScope, PeriodType, RoundProblems, SubmissionDetail, SubmissionPage,
  SubmissionRequest, SubmissionResult, Topic, UserMe, WrongNotePage,
} from './types'

export const authApi = {
  async signIn(code: string) {
    const { data } = await api.post<{ accessToken: string; refreshToken: string }>('/auth/signin', { code })
    tokenStore.set(data.accessToken, data.refreshToken, true)
    return data
  },
  async signOut() {
    try { await api.post('/auth/signout') } finally { tokenStore.clear() }
  },
}

export const problemsApi = {
  list(params: { page?: number; size?: number; language?: string; difficulty?: string; keyword?: string; sort?: string } = {}) {
    return api.get<ProblemPage>('/problems', { params }).then(({ data }) => data)
  },
  detail(problemId: number) {
    return api.get<ProblemDetail>(`/problems/${problemId}`).then(({ data }) => data)
  },
  currentRound() {
    return api.get<RoundProblems>('/rounds/current/problems').then(({ data }) => data)
  },
}

export const submissionsApi = {
  submit(request: SubmissionRequest) {
    return api.post<SubmissionResult>('/submissions', request, { timeout: LONG_TIMEOUT }).then(({ data }) => data)
  },
  run(request: { language: SubmissionRequest['language']; code: string; stdin?: string }) {
    return api.post<CodeRunResult>('/run', request, { timeout: LONG_TIMEOUT }).then(({ data }) => data)
  },
  history(params: { page?: number; size?: number; problemId?: number; from?: string; to?: string } = {}) {
    const { page = 0, size = 20, problemId, from, to } = params
    return api.get<SubmissionPage>('/submissions/me', { params: { page, size, problemId, from, to } }).then(({ data }) => data)
  },
  detail(submissionId: number) {
    return api.get<SubmissionDetail>(`/submissions/me/${submissionId}`).then(({ data }) => data)
  },
  bestScores() {
    return api.get<BestScore[]>('/submissions/me/best-scores').then(({ data }) => data)
  },
  wrongNotes(params: { solved?: boolean; page?: number; size?: number } = {}) {
    const { solved, page = 0, size = 20 } = params
    return api.get<WrongNotePage>('/submissions/me/wrong-notes', { params: { solved, page, size } }).then(({ data }) => data)
  },
  feedback(submissionId: number) {
    return api.get<{ timeComplexityScore: number; readabilityScore: number; originalityScore: number; comment: string }>(`/submissions/${submissionId}/feedback`, { timeout: LONG_TIMEOUT })
      .then(({ data, status }) => status === 202 ? null : ({
        timeComplexityScore: data.timeComplexityScore,
        readabilityScore: data.readabilityScore,
        originalityScore: data.originalityScore,
        comment: data.comment,
      }))
  },
}

export const rankingsApi = {
  list(period: PeriodType, scope: RankingScope = 'SCHOOL') {
    return api.get<RankingList>('/rankings', { params: { period, scope } }).then(({ data }) => data)
  },
}

export const learningApi = {
  currentRound: () => api.get<CurrentRound>('/rounds/current').then(({ data }) => data),
  currentTopic: () => api.get<Topic>('/topics/current').then(({ data }) => data),
  nextTopic: () => api.get<Topic>('/topics/next').then(({ data }) => data),
  user: () => api.get<UserMe>('/users/me').then(({ data }) => data),
  setAnonymous: (anonymousDefault: boolean) => api.patch<AnonymousResult>('/users/me/anonymous', { anonymousDefault }, { timeout: LONG_TIMEOUT }).then(({ data }) => data),
  periodicFeedback: (period: FeedbackPeriod) => api.get<PeriodFeedback>('/feedback/periodic', { params: { period }, timeout: LONG_TIMEOUT }).then(({ data }) => data),
}
