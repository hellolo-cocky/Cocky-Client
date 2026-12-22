const KEY = 'cocky.problemList'

/** 문제를 보고 돌아올 때 보던 페이지와 검색 조건이 그대로 있도록 탭마다 마지막 목록 주소를 기억한다. */
export function rememberProblemList(search: string) {
  sessionStorage.setItem(KEY, search)
}

export function problemListAddress() {
  return `/problems${sessionStorage.getItem(KEY) ?? ''}`
}
