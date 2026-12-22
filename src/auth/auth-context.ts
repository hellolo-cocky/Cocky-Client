import { createContext } from 'react'
import type { UserMe } from '../api/types'

export type AuthValue = {
  user: UserMe | null
  isAuthenticated: boolean
  loading: boolean
  /** 만료가 아니라 사용자가 직접 로그아웃한 상태 */
  signedOut: boolean
  /** 로그인 정보는 있지만 서버에 연결하지 못해 사용자를 확인하지 못한 상태 */
  unavailable: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthValue | null>(null)
