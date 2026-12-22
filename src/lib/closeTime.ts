/** 서버가 시간대 없이 보내는 한국 시각을 기기의 시간대와 상관없이 읽는다. */
export function closeTime(closeAt: string) {
  return new Date(/(Z|[+-]\d{2}:?\d{2})$/.test(closeAt) ? closeAt : `${closeAt}+09:00`).getTime()
}
