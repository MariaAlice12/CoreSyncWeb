import { Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/auth'
import { dashboardPath } from '../../utils/roles'

/** Manda cada perfil para o próprio painel. */
function DashboardRedirect() {
  const { userRole } = useAuth()
  return <Navigate to={dashboardPath(userRole) ?? '/'} replace />
}

export default DashboardRedirect
