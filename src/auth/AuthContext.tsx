import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { isServerUnavailable, tokenStore } from '../api/client'
import { authApi, learningApi } from '../api/services'
import type { UserMe } from '../api/types'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserMe | null>(null)
  const [loading, setLoading] = useState(() => Boolean(tokenStore.getAccess()))

  const [signedOut, setSignedOut] = useState(false)
  const [unavailable, setUnavailable] = useState(false)

  const refresh = useCallback(async () => {
    if (!tokenStore.getAccess()) {
      setUser(null)
      setUnavailable(false)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      setUser(await learningApi.user())
      setSignedOut(false)
      setUnavailable(false)
    } catch (error) {
      setUser(null)
      setUnavailable(isServerUnavailable(error))
    } finally {
      setLoading(false)
    }
  }, [])

  const signOut = useCallback(async () => {
    await authApi.signOut().catch(() => undefined)
    setSignedOut(true)
    setUser(null)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    const onExpired = () => setUser(null)
    window.addEventListener('cocky:session-expired', onExpired)
    return () => window.removeEventListener('cocky:session-expired', onExpired)
  }, [])

  const value = useMemo(() => ({ user, isAuthenticated: Boolean(user), loading, signedOut, unavailable, refresh, signOut }), [user, loading, signedOut, unavailable, refresh, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
