import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from '../contexts/AuthContext'
import ProtectedRoute from '../components/ProtectedRoute'
import DashboardRedirect from '../components/DashboardRedirect'
import Home from '../pages/Home'
import NotFound from '../pages/NotFound'
import ForgotPassword from '../pages/ForgotPassword'
import ResetPassword from '../pages/ResetPassword'
import { setRole, setToken, setUserId } from '../utils/token'
import { fakeJwt, inSeconds } from './jwt'
import type { Role } from '../utils/roles'

/** Mostra a rota atual para os testes conferirem redirecionamentos. */
function Where() {
  return <div data-testid="where">{useLocation().pathname}</div>
}

const page = (name: string) => <p>{name}</p>

/** Mesma árvore de rotas do main.tsx, com páginas de mentira nos painéis. */
export function renderApp(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/esqueci-senha" element={<ForgotPassword />} />
          <Route path="/redefinir-senha" element={<ResetPassword />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardRedirect />} />
            <Route path="/perfil" element={page('perfil')} />
          </Route>
          <Route element={<ProtectedRoute roles={['aluno']} />}>
            <Route path="/dashboard/atleta" element={page('painel do atleta')} />
          </Route>
          <Route element={<ProtectedRoute roles={['professor']} />}>
            <Route path="/dashboard/professor" element={page('painel do professor')} />
          </Route>
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/dashboard/admin" element={page('painel do admin')} />
          </Route>
          <Route element={<ProtectedRoute roles={['professor', 'admin']} />}>
            <Route path="/criar-treino" element={page('criar treino')} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Where />
      </AuthProvider>
    </MemoryRouter>,
  )
}

/** Sessão salva como se o usuário já tivesse logado. */
export function loginAs(role: Role | string, expiresIn = 3600) {
  setToken(fakeJwt({ sub: 7, exp: inSeconds(expiresIn) }))
  setRole(role)
  setUserId(7)
}
