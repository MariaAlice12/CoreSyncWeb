import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext } from './auth'
import { getToken, getRole, getUserId, isTokenExpired, expireSession, SESSION_EXPIRED_EVENT } from '../utils/token'

/** Sessão salva ainda válida? Um token já vencido é descartado na abertura do app. */
function hasValidSession(): boolean {
  const token = getToken()
  if (!token) return false
  if (isTokenExpired(token)) {
    expireSession()
    return false
  }
  return true
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(hasValidSession)
  const [userRole, setUserRole] = useState<string | null>(() => getRole())
  const [userId, setUserId] = useState<number | null>(() => getUserId())

  function signIn(token: string, role?: string, id?: number) {
    setIsAuthenticated(!!token)
    setUserRole(role ?? getRole())
    setUserId(id ?? getUserId())
  }

  function signOut() {
    setIsAuthenticated(false)
    setUserRole(null)
    setUserId(null)
  }

  // A API recusou o token (ver services/api.ts): sai da conta; as rotas
  // protegidas então levam de volta ao login.
  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, signOut)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, signOut)
  }, [])

  return (
    <AuthContext.Provider value={{ isAuthenticated, userRole, userId, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
