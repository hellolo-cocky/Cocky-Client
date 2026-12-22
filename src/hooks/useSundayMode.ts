import { useEffect, useState } from 'react'
import { learningApi } from '../api/services'
import { isSundayInKorea } from '../lib/schedule'

/** 열린 회차가 있으면 일요일이어도 평소처럼 쓰고, 회차를 못 불러온 일요일에만 열람 모드로 바꾼다. */
export function useSundayMode(enabled = true) {
  const [isSunday, setIsSunday] = useState(false)

  useEffect(() => {
    if (!enabled) {
      setIsSunday(false)
      return
    }

    let active = true
    learningApi
      .currentRound()
      .then(() => {
        if (active) setIsSunday(false)
      })
      .catch(() => {
        if (active) setIsSunday(isSundayInKorea())
      })
    return () => {
      active = false
    }
  }, [enabled])

  return isSunday
}
