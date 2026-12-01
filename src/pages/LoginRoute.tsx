import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import AccountPage from '../AccountPage'
import { useAuth } from '../auth/useAuth'

export default function LoginRoute() {
  const navigate = useNavigate()
  const { refresh } = useAuth()

  const goHome = useCallback(() => navigate('/'), [navigate])

  const handleAuthenticated = useCallback(async () => {
    await refresh()
    navigate('/', { replace: true })
  }, [navigate, refresh])

  return <AccountPage onBack={goHome} onAuthenticated={handleAuthenticated} />
}
