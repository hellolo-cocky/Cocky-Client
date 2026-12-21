import { useEffect, useState } from 'react'
import { learningApi } from '../api/services'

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
      .then((round) => {
        if (active) setIsSunday(round.isSunday)
      })
      .catch(() => {
        if (active) setIsSunday(false)
      })
    return () => {
      active = false
    }
  }, [enabled])

  return isSunday
}
