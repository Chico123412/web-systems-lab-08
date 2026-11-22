import { createContext } from 'react'
import type { LoginData, User } from '../types/auth'

export interface AuthValue {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
  login: (data: LoginData) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthValue | null>(null)
