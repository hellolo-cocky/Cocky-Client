import { createContext } from 'react'
import type { UserMe } from '../api/types'

export type AuthValue = {
  user: UserMe | null
  isAuthenticated: boolean
  loading: boolean
  /** 만료가 아니라 사용자가 직접 로그아웃한 상태 */
  signedOut: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthValue | null>(null)
