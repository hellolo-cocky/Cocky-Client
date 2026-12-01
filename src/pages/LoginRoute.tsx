import { useNavigate } from 'react-router-dom'
import AccountPage from '../AccountPage'
import { useAuth } from '../auth/useAuth'

export default function LoginRoute() {
  const navigate = useNavigate()
  const { refresh } = useAuth()

  return (
    <AccountPage
      onBack={() => navigate('/')}
      onAuthenticated={async () => {
        await refresh()
        navigate('/', { replace: true })
      }}
    />
  )
}
