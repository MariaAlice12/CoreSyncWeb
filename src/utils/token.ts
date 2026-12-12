const TOKEN_KEY = 'coresync_token'
const ROLE_KEY = 'coresync_role'
const USER_ID_KEY = 'coresync_user_id'

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY)
export const setToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token)
export const removeToken = (): void => localStorage.removeItem(TOKEN_KEY)

export const getRole = (): string | null => localStorage.getItem(ROLE_KEY)
export const setRole = (role: string): void => localStorage.setItem(ROLE_KEY, role)
export const removeRole = (): void => localStorage.removeItem(ROLE_KEY)

export const getUserId = (): number | null => {
  const v = localStorage.getItem(USER_ID_KEY)
  return v ? Number(v) : null
}
export const setUserId = (id: number): void => localStorage.setItem(USER_ID_KEY, String(id))
export const removeUserId = (): void => localStorage.removeItem(USER_ID_KEY)

/** Remove token, papel e id do usuário (sair da conta ou sessão expirada). */
export const clearSession = (): void => {
  removeToken()
  removeRole()
  removeUserId()
}

// Aviso de "sessão expirada" para a tela de login: sobrevive ao redirecionamento
// e some ao fechar a aba.
const EXPIRED_KEY = 'coresync_session_expired'

/** Disparado quando a API responde 401 a uma requisição autenticada. */
export const SESSION_EXPIRED_EVENT = 'coresync:session-expired'

export const markSessionExpired = (): void => sessionStorage.setItem(EXPIRED_KEY, '1')
export const wasSessionExpired = (): boolean => sessionStorage.getItem(EXPIRED_KEY) === '1'
export const clearSessionExpired = (): void => sessionStorage.removeItem(EXPIRED_KEY)

/**
 * Encerra a sessão por expiração: limpa os dados e avisa o app. Só age se ainda
 * houver sessão: várias requisições em andamento podem receber 401 juntas.
 */
export const expireSession = (): void => {
  if (!getToken()) return
  clearSession()
  markSessionExpired()
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
}

/**
 * true se o JWT já venceu (campo `exp`). Token ilegível conta como vencido.
 * Só lê o payload para decidir a navegação; quem valida o token é a API.
 */
export const isTokenExpired = (token: string): boolean => {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(payload)) as { exp?: number }
    return typeof exp === 'number' && exp * 1000 <= Date.now()
  } catch {
    return true
  }
}
