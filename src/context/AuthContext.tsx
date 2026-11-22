import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { isAbortError } from '../api/httpClient'
import { authRepository } from '../repositories/authRepository'
import type { LoginData, User } from '../types/auth'
import { AuthContext } from './auth-context'

const TOKEN_KEY = 'study-planner-token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(Boolean(token))
  const generation = useRef(0)

  const logout = useCallback(() => {
    generation.current += 1
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    const current = generation.current
    authRepository
      .getCurrentUser(token, controller.signal)
      .then((data) => {
        if (generation.current === current) setUser(data)
      })
      .catch((error: unknown) => {
        if (!isAbortError(error) && generation.current === current) logout()
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [token, logout])

  const login = useCallback(async (data: LoginData) => {
    const current = generation.current
    const response = await authRepository.login(data)
    if (current !== generation.current) return
    localStorage.setItem(TOKEN_KEY, response.accessToken)
    setToken(response.accessToken)
    setUser(response)
    setLoading(false)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      loading,
      login,
      logout,
    }),
    [user, token, loading, login, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
