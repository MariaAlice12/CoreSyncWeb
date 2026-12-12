import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { AuthProvider } from './contexts/AuthContext'
import { NotificationProvider } from './contexts/NotificationContext'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardRedirect from './components/DashboardRedirect'
import Home from './pages/Home'

// Cada tela vira um arquivo JS separado, baixado só quando a rota é aberta
// (os painéis levam junto Recharts e FullCalendar). A tela de entrada fica
// no pacote principal porque é a primeira que todo mundo abre.
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'))
const ProfessorDashboard = lazy(() => import('./pages/ProfessorDashboard'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const CreateTraining = lazy(() => import('./pages/CreateTraining'))
const EditTraining = lazy(() => import('./pages/EditTraining'))
const CreateEvent = lazy(() => import('./pages/CreateEvent'))
const EditEvent = lazy(() => import('./pages/EditEvent'))
const EventDetail = lazy(() => import('./pages/EventDetail'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const Agenda = lazy(() => import('./pages/Agenda'))
const NotFound = lazy(() => import('./pages/NotFound'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))

// Depois de um deploy novo, quem está com a página antiga aberta pede arquivos
// de tela que não existem mais: recarrega para pegar a versão nova (uma vez
// por minuto, para não entrar em loop se o erro for outro).
window.addEventListener('vite:preloadError', event => {
  const last = Number(sessionStorage.getItem('coresync_chunk_reload') ?? 0)
  if (Date.now() - last < 60_000) return
  event.preventDefault()
  sessionStorage.setItem('coresync_chunk_reload', String(Date.now()))
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Suspense fallback={<p className="page-loading">Carregando...</p>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/esqueci-senha" element={<ForgotPassword />} />
              <Route path="/redefinir-senha" element={<ResetPassword />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardRedirect />} />
                <Route path="/evento/:id" element={<EventDetail />} />
                <Route path="/perfil" element={<ProfilePage />} />
                <Route path="/agenda" element={<Agenda />} />
              </Route>
              <Route element={<ProtectedRoute roles={['aluno']} />}>
                <Route path="/dashboard/atleta" element={<StudentDashboard />} />
              </Route>
              <Route element={<ProtectedRoute roles={['professor']} />}>
                <Route path="/dashboard/professor" element={<ProfessorDashboard />} />
              </Route>
              <Route element={<ProtectedRoute roles={['admin']} />}>
                <Route path="/dashboard/admin" element={<AdminDashboard />} />
              </Route>
              <Route element={<ProtectedRoute roles={['professor', 'admin']} />}>
                <Route path="/criar-treino" element={<CreateTraining />} />
                <Route path="/editar-treino/:id" element={<EditTraining />} />
                <Route path="/criar-evento" element={<CreateEvent />} />
                <Route path="/editar-evento/:id" element={<EditEvent />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
