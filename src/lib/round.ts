import axios from 'axios'

/** 열린 회차가 없다는 응답인지. 연결 실패와 구분해야 풀 수 있는 문제를 마감으로 잘못 안내하지 않는다. */
export function isNoOpenRound(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 404
}
