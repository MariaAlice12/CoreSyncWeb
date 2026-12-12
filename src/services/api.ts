import { expireSession, getToken } from '../utils/token'

export const BASE_URL = import.meta.env.VITE_API_URL ?? ''

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken()
  // Com FormData o navegador define o Content-Type (multipart + boundary).
  const isFormData = options?.body instanceof FormData
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...((options?.headers as Record<string, string>) ?? {}),
    },
  })

  // Token recusado (vencido ou inválido): encerra a sessão e o app volta ao
  // login. O login em si (/auth/...) responde 401 para senha errada, e isso
  // continua sendo só um erro do formulário.
  if (response.status === 401 && token && !path.startsWith('/auth/')) {
    expireSession()
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const message = Array.isArray(body?.message) ? body.message.join('\n') : body?.message
    throw new Error(message ?? `HTTP ${response.status}: ${response.statusText}`)
  }

  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export default request
