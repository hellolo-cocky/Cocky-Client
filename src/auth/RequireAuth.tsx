import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'
import { tokenStore } from '../api/client'
import ServerUnavailable from '../components/ui/ServerUnavailable'

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading, signedOut, unavailable, refresh } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-3 border-line border-t-brand" />
      </div>
    )
  }

  if (!isAuthenticated && !tokenStore.getAccess()) {
    return <Navigate to="/login" state={signedOut ? null : { from: location }} replace />
  }

  if (unavailable) return <ServerUnavailable onRetry={refresh} />

  return <>{children}</>
}
