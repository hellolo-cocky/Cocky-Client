import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { getLang, type Message } from '../lib/i18n'
import type { ApiError } from './types'

const API_BASE_URL = (import.meta.env.DEV ? '/api/v1' : (import.meta.env.VITE_API_BASE_URL || 'https://cocky-api.https.gsmsv.site/api/v1')).replace(/\/$/, '')
const ACCESS_TOKEN_KEY = 'cocky.accessToken'
const REFRESH_TOKEN_KEY = 'cocky.refreshToken'

export const api = axios.create({ baseURL: API_BASE_URL, timeout: 20_000, headers: { 'Content-Type': 'application/json' } })
export const LONG_TIMEOUT = 120_000
// 재발급이 끝날 때까지 다른 탭도 기다리므로, 응답이 없으면 끊는다.
const refreshClient = axios.create({ baseURL: API_BASE_URL, headers: { 'Content-Type': 'application/json' }, timeout: 15_000 })

const isPersistentSession = () => localStorage.getItem(ACCESS_TOKEN_KEY) !== null

export const tokenStore = {
  getAccess: () => localStorage.getItem(ACCESS_TOKEN_KEY) || sessionStorage.getItem(ACCESS_TOKEN_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_TOKEN_KEY) || sessionStorage.getItem(REFRESH_TOKEN_KEY),
  set: (accessToken: string, refreshToken: string, keepSignedIn = isPersistentSession()) => {
    // 지웠다가 쓰면 그 사이 다른 탭이 로그아웃된 것으로 볼 수 있어서 바로 덮어쓴다.
    const [storage, unused] = keepSignedIn ? [localStorage, sessionStorage] : [sessionStorage, localStorage]
    storage.setItem(ACCESS_TOKEN_KEY, accessToken)
    storage.setItem(REFRESH_TOKEN_KEY, refreshToken)
    unused.removeItem(ACCESS_TOKEN_KEY)
    unused.removeItem(REFRESH_TOKEN_KEY)
  },
  clear: () => {
    for (const storage of [localStorage, sessionStorage]) {
      storage.removeItem(ACCESS_TOKEN_KEY)
      storage.removeItem(REFRESH_TOKEN_KEY)
    }
  },
}

type RetriableRequest = InternalAxiosRequestConfig & { _retriedAfterRefresh?: boolean }
let refreshInFlight: Promise<string | null> | null = null

/** 네트워크 오류나 5xx처럼 로그인 여부와 상관없이 서버에 닿지 못한 실패 */
export function isServerUnavailable(error: unknown) {
  return axios.isAxiosError(error) && (!error.response || error.response.status >= 500)
}

/** 새 access 토큰을 돌려준다. 로그인이 끝났으면 null, 서버에 닿지 못했으면 예외를 던진다. */
async function reissue(rejectedAccessToken: string | null) {
  // 기다리는 동안 다른 탭이 이미 새 토큰을 받았으면 그 토큰을 쓴다.
  const storedAccessToken = tokenStore.getAccess()
  if (storedAccessToken && storedAccessToken !== rejectedAccessToken) return storedAccessToken

  const refreshToken = tokenStore.getRefresh()
  if (!refreshToken) return null

  try {
    const { data } = await refreshClient.put<{ accessToken: string; refreshToken: string }>('/auth/reissue', { refreshToken })
    // 그 사이 다른 탭에서 로그아웃하거나 다시 로그인했으면 덮어쓰지 않는다.
    if (tokenStore.getRefresh() !== refreshToken) return tokenStore.getAccess()
    tokenStore.set(data.accessToken, data.refreshToken)
    return data.accessToken
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error
    return tokenStore.getRefresh() === refreshToken ? null : tokenStore.getAccess()
  }
}

/** refresh 토큰은 한 번만 쓸 수 있어서, 여러 탭이 동시에 재발급하지 않게 한다. */
function reissueOnce(rejectedAccessToken: string | null) {
  refreshInFlight ??= (navigator.locks
    ? navigator.locks.request('cocky.reissue', () => reissue(rejectedAccessToken))
    : reissue(rejectedAccessToken)
  ).finally(() => { refreshInFlight = null })
  return refreshInFlight
}

api.interceptors.request.use((config) => {
  const accessToken = tokenStore.getAccess()
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  // 문제 본문과 AI 피드백은 서버가 이 언어로 보내 준다.
  config.headers['Accept-Language'] = getLang()
  return config
})

api.interceptors.response.use((response) => response, async (error: AxiosError<ApiError>) => {
  const request = error.config as RetriableRequest | undefined
  const code = error.response?.data?.code
  if (error.response?.status !== 401 || !request || request._retriedAfterRefresh) {
    return Promise.reject(error)
  }

  if (code === 'TOKEN_EXPIRED' && tokenStore.getRefresh()) {
    request._retriedAfterRefresh = true
    const rejectedAccessToken = String(request.headers.Authorization ?? '').replace(/^Bearer /, '') || null
    // 서버에 닿지 못한 실패는 여기서 그대로 던져져 토큰이 남는다.
    const accessToken = await reissueOnce(rejectedAccessToken)
    if (accessToken) {
      request.headers.Authorization = `Bearer ${accessToken}`
      return api(request)
    }
  }

  if (code === 'TOKEN_INVALID' || code === 'TOKEN_EXPIRED') {
    tokenStore.clear()
    window.dispatchEvent(new CustomEvent('cocky:session-expired'))
  }
  return Promise.reject(error)
})

export function getApiErrorCode(error: unknown) {
  return axios.isAxiosError<ApiError>(error) ? error.response?.data?.code : undefined
}

/** 언어를 바꿔도 안내가 따라 바뀌도록 번역하지 않은 문구를 돌려준다. 화면에 그릴 때 t()로 번역한다. */
export function getApiErrorMessage(error: unknown, fallback: Message = '요청을 처리하지 못했습니다.'): Message {
  if (axios.isAxiosError(error) && error.code === 'ECONNABORTED') return '서버 응답이 늦어요. 잠시 후 다시 시도해 주세요'
  const code = getApiErrorCode(error)
  if (!code) return fallback
  const messages: Record<string, Message> = {
    INVALID_REQUEST: '요청 값을 확인해주세요.',
    TOKEN_EXPIRED: '로그인이 만료되었습니다. 다시 로그인해주세요.',
    TOKEN_INVALID: '로그인 정보를 확인할 수 없습니다. 다시 로그인해주세요.',
    SIGNUP_NOT_ALLOWED: 'DataGSM 계정의 가입 조건을 확인해주세요.',
    PROBLEM_NOT_FOUND: '존재하지 않는 문제예요.',
    SUBMISSION_NOT_FOUND: '제출 기록을 찾을 수 없어요.',
    OAUTH_CODE_INVALID: '인증 코드가 유효하지 않습니다. 다시 로그인해주세요.',
    OAUTH_SERVER_ERROR: 'DataGSM 서버에 문제가 있어요. 잠시 후 다시 로그인해 주세요.',
    ROUND_CLOSED: '마감된 문제예요.',
    ROUND_NOT_FOUND: '지금 열린 회차가 없어요.',
    LANGUAGE_MISMATCH: '이 문제는 다른 언어로 제출할 수 없어요.',
    RATE_LIMIT_EXCEEDED: '요청이 너무 많아요. 1분 뒤에 다시 시도해 주세요.',
    JUDGE_BUSY: '지금 채점이 몰려 있어요. 잠시 후 다시 시도해 주세요.',
    JUDGE_EXECUTION_FAILED: '채점 서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.',
    TEST_CASE_NOT_CONFIGURED: '문제에 오류가 있어 채점할 수 없어요.',
  }
  if (messages[code]) return messages[code]
  console.error(`안내 문구가 없는 에러 코드: ${code}`, error)
  return fallback
}

/** 채점 서버나 연결 문제라서 같은 코드를 다시 제출하면 될 수 있는 실패인지 */
export function isRetryableSubmitError(error: unknown) {
  if (!axios.isAxiosError(error)) return false
  const code = getApiErrorCode(error)
  if (code === 'JUDGE_BUSY' || code === 'JUDGE_EXECUTION_FAILED') return true
  if (code === 'TEST_CASE_NOT_CONFIGURED') return false
  return !error.response || error.response.status >= 500
}
