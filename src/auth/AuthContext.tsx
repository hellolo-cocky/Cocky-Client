import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { tokenStore } from '../api/client'
import { authApi, learningApi } from '../api/services'
import type { UserMe } from '../api/types'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserMe | null>(null)
  const [loading, setLoading] = useState(() => Boolean(tokenStore.getAccess()))

  const refresh = useCallback(async () => {
    if (!tokenStore.getAccess()) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      setUser(await learningApi.user())
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const signOut = useCallback(async () => {
    await authApi.signOut().catch(() => undefined)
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

  const value = useMemo(() => ({ user, isAuthenticated: Boolean(user), loading, refresh, signOut }), [user, loading, refresh, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
