const RETURN_PATH_KEY = 'cocky.returnPath'

function isInternalPath(path: string) {
  if (!path.startsWith('/')) return false
  try {
    // '//host'처럼 외부로 해석되는 주소를 걸러낸다.
    return new URL(path, window.location.origin).origin === window.location.origin
  } catch {
    return false
  }
}

export function saveReturnPath(path: string | null) {
  if (path && isInternalPath(path)) sessionStorage.setItem(RETURN_PATH_KEY, path)
  else sessionStorage.removeItem(RETURN_PATH_KEY)
}

export function readReturnPath() {
  const path = sessionStorage.getItem(RETURN_PATH_KEY)
  return path && isInternalPath(path) ? path : '/'
}
