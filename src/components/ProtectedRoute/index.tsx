import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/auth'
import { dashboardPath, type Role } from '../../utils/roles'

/**
 * Exige login e, com `roles`, um dos perfis listados. Quem não tem o perfil
 * volta para o próprio painel; sem login (ou com papel desconhecido), para a
 * tela de entrada. A API continua sendo quem de fato bloqueia os dados.
 */
function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { isAuthenticated, userRole } = useAuth()
  const home = dashboardPath(userRole)
  // state.login: a tela de entrada abre no formulário de login, não no cadastro
  if (!isAuthenticated || !home) return <Navigate to="/" replace state={{ login: true }} />
  if (roles && !roles.includes(userRole as Role)) return <Navigate to={home} replace />
  return <Outlet />
}

export default ProtectedRoute
