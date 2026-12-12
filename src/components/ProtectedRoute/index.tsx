import { useCallback } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/auth'
import { dashboardPath, type Role } from '../../utils/roles'
import ErrorBanner from '../ErrorBanner'

const ACCESS_DENIED_MESSAGE = 'Você não tem acesso a essa página.'

/**
 * Exige login e, com `roles`, um dos perfis listados. Quem não tem o perfil
 * volta para o próprio painel, com um aviso do porquê; sem login (ou com papel
 * desconhecido), para a tela de entrada. A API continua sendo quem de fato
 * bloqueia os dados.
 */
function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { isAuthenticated, userRole } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const denied = (location.state as { denied?: boolean } | null)?.denied === true
  // Fecha o aviso limpando o state, para ele não voltar num recarregamento.
  const dismiss = useCallback(
    () => navigate(location.pathname + location.search, { replace: true, state: null }),
    [navigate, location.pathname, location.search],
  )

  const home = dashboardPath(userRole)
  // state.login: a tela de entrada abre no formulário de login, não no cadastro
  if (!isAuthenticated || !home) return <Navigate to="/" replace state={{ login: true }} />
  if (roles && !roles.includes(userRole as Role)) {
    return <Navigate to={home} replace state={{ denied: true }} />
  }
  return (
    <>
      {denied && <ErrorBanner message={ACCESS_DENIED_MESSAGE} onClose={dismiss} />}
      <Outlet />
    </>
  )
}

export default ProtectedRoute
