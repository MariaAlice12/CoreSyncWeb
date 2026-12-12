import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import './style.css'
import Input from '../../components/Input'
import Select from '../../components/Select'
import Button from '../../components/Button'
import useForm from '../../hooks/useForm'
import { login, register } from '../../services/auth.service'
import { useAuth } from '../../contexts/auth'
import { dashboardPath } from '../../utils/roles'
import { clearSessionExpired, wasSessionExpired, SESSION_EXPIRED_EVENT } from '../../utils/token'
import { SHIFT_LABELS, type RegisterPayload, type Shift } from '../../types'

const SHIFT_OPTIONS = Object.entries(SHIFT_LABELS).map(([value, label]) => ({ value, label }))

const REGISTER_INITIAL = {
  name: '', email: '', telephone: '', password: '',
  course: '', shift: '', campus: '',
}
const LOGIN_INITIAL = { email: '', password: '' }

function parseError(err: unknown): string {
  if (err instanceof Error) {
    if (err.message.toLowerCase().includes('fetch') || err.message.toLowerCase().includes('network')) {
      return 'Não foi possível conectar ao servidor'
    }
    return err.message
  }
  return 'Erro desconhecido'
}

function Home() {
  const location = useLocation()
  // Veio de uma sessão expirada: abre direto no login com o aviso. Veio de uma
  // página protegida sem estar logado: abre no login.
  const [expired, setExpired] = useState(wasSessionExpired)
  // state.notice: aviso vindo de outra tela (ex.: senha redefinida)
  const routeState = location.state as { login?: boolean; notice?: string } | null
  const [isLogin, setIsLogin] = useState(() => expired || routeState?.login === true)
  const notice = routeState?.notice
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { signIn, isAuthenticated, userRole } = useAuth()
  const registerForm = useForm(REGISTER_INITIAL)
  const loginForm = useForm(LOGIN_INITIAL)

  // O aviso aparece uma vez só.
  useEffect(() => {
    if (expired) clearSessionExpired()
  }, [expired])

  // A sessão pode expirar com esta tela já aberta (resposta 401 que chega
  // depois do redirecionamento).
  useEffect(() => {
    function onExpired() {
      setExpired(true)
      setIsLogin(true)
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
  }, [])

  // Já logado: vai direto para o próprio painel.
  const home = dashboardPath(userRole)
  if (isAuthenticated && home) return <Navigate to={home} replace />

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      // O cadastro público é só para atletas; professores são criados pelo admin.
      const { course, shift, campus, ...base } = registerForm.values
      const payload: RegisterPayload = {
        ...base,
        userType: 'aluno',
        campus: campus || undefined,
        course: course || undefined,
        shift: (shift || undefined) as Shift | undefined,
      }
      const data = await register(payload)
      signIn(data.access_token, data.user?.userType, data.user?.id)
      navigate('/dashboard')
    } catch (err) {
      setError(parseError(err))
    } finally {
      setLoading(false)
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await login(loginForm.values)
      signIn(data.access_token, data.user?.userType, data.user?.id)
      navigate('/dashboard')
    } catch (err) {
      setError(parseError(err))
    } finally {
      setLoading(false)
    }
  }

  function switchToLogin() {
    setIsLogin(true)
    setError('')
  }

  function switchToRegister() {
    setIsLogin(false)
    setError('')
  }

  return (
    <div className="page">
      {!isLogin ? (
        <form className="auth-card" onSubmit={handleRegister}>
          <h1>Cadastre-se</h1>
          <p className="auth-card__hint">Cadastro de atletas. Professores recebem acesso pela administração.</p>
          <Input name="name" type="text" placeholder="Nome" value={registerForm.values.name} onChange={registerForm.handleChange} />
          <Input name="email" type="email" placeholder="Email" value={registerForm.values.email} onChange={registerForm.handleChange} />
          <Input name="telephone" type="tel" placeholder="Telefone" value={registerForm.values.telephone} onChange={registerForm.handleChange} />
          <Input name="password" type="password" placeholder="Senha" value={registerForm.values.password} onChange={registerForm.handleChange} />
          <Input name="course" type="text" placeholder="Curso (ex.: Sistemas de Informação)" value={registerForm.values.course} onChange={registerForm.handleChange} />
          <Select name="shift" placeholder="Turno" options={SHIFT_OPTIONS} value={registerForm.values.shift} onChange={registerForm.handleChange} />
          <Input name="campus" type="text" placeholder="Campus / unidade (opcional)" value={registerForm.values.campus} onChange={registerForm.handleChange} />
          {error && <p className="form-error">{error}</p>}
          <Button type="submit" disabled={loading}>{loading ? 'Aguarde...' : 'Cadastrar'}</Button>
          <p className="switch">
            Já tem conta?
            <span onClick={switchToLogin}> Entrar</span>
          </p>
        </form>
      ) : (
        <form className="auth-card" onSubmit={handleLogin}>
          <h1>Bem-vindo(a) de volta</h1>
          {expired && !error && <p className="form-info">Sua sessão expirou. Entre novamente para continuar.</p>}
          {notice && !expired && !error && <p className="form-info">{notice}</p>}
          <Input name="email" type="email" placeholder="Email" value={loginForm.values.email} onChange={loginForm.handleChange} />
          <Input name="password" type="password" placeholder="Senha" value={loginForm.values.password} onChange={loginForm.handleChange} />
          {error && <p className="form-error">{error}</p>}
          <Button type="submit" disabled={loading}>{loading ? 'Aguarde...' : 'Entrar'}</Button>
          <Link className="auth-card__link" to="/esqueci-senha">Esqueci minha senha</Link>
          <p className="switch">
            Não tem conta?
            <span onClick={switchToRegister}> Cadastre-se</span>
          </p>
        </form>
      )}
    </div>
  )
}

export default Home
