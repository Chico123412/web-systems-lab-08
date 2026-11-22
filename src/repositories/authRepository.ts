import { httpClient } from '../api/httpClient'
import type { LoginData, LoginResponse, User } from '../types/auth'

export const authRepository = {
  login(data: LoginData): Promise<LoginResponse> {
    return httpClient<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) })
  },
  getCurrentUser(token: string, signal?: AbortSignal): Promise<User> {
    return httpClient<User>('/auth/me', { token, signal })
  },
}
