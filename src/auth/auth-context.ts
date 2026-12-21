import { createContext } from 'react'
import type { UserMe } from '../api/types'

export type AuthValue = {
  user: UserMe | null
  isAuthenticated: boolean
  loading: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthValue | null>(null)
