import request from './api'
import type { LoginPayload, RegisterPayload, AuthResponse } from '../types'
import { setToken, setRole, setUserId, clearSession, clearSessionExpired } from '../utils/token'

export const login = async (payload: LoginPayload): Promise<AuthResponse> => {
  const data = await request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(payload) })
  setToken(data.access_token)
  clearSessionExpired()
  if (data.user?.userType) setRole(data.user.userType)
  if (data.user?.id) setUserId(data.user.id)
  return data
}

export const register = async (payload: RegisterPayload): Promise<AuthResponse> => {
  await request('/user', { method: 'POST', body: JSON.stringify(payload) })
  // Backend não retorna token no cadastro — faz login automático
  return login({ email: payload.email, password: payload.password })
}

export const logout = (): void => clearSession()

/** Pede o link de redefinição de senha (a resposta não diz se o e-mail existe). */
export const forgotPassword = (email: string) =>
  request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) })

/** Define a nova senha com o token recebido no e-mail. */
export const resetPassword = (token: string, password: string) =>
  request<{ message: string }>('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) })
