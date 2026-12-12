import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import '../Home/style.css'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { logout, resetPassword } from '../../services/auth.service'
import { useAuth } from '../../contexts/auth'

const MIN_LENGTH = 6

/** Cria a nova senha a partir do link enviado por e-mail (?token=...). */
function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { signOut } = useAuth()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password.length < MIN_LENGTH) return setError(`A senha deve ter pelo menos ${MIN_LENGTH} caracteres`)
    if (password !== confirm) return setError('As senhas não coincidem')
    setLoading(true)
    try {
      const { message } = await resetPassword(token, password)
      // Os logins anteriores da conta deixam de valer: sai também deste navegador.
      logout()
      signOut()
      navigate('/', { replace: true, state: { login: true, notice: message } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível redefinir a senha')
      setLoading(false)
    }
  }

  if (!/^[0-9a-f]{64}$/i.test(token)) {
    return (
      <div className="page">
        <div className="auth-card">
          <h1>Link inválido</h1>
          <p className="auth-card__hint">Este link de redefinição de senha está incompleto ou incorreto. Peça um novo.</p>
          <Link className="auth-card__link" to="/esqueci-senha">Pedir um novo link</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Nova senha</h1>
        <p className="auth-card__hint">Escolha uma nova senha para a sua conta.</p>
        <Input name="password" type="password" placeholder="Nova senha" autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} />
        <Input name="confirm" type="password" placeholder="Repita a nova senha" autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} />
        {error && <p className="form-error">{error}</p>}
        {error.startsWith('Link inválido') && (
          <Link className="auth-card__link" to="/esqueci-senha">Pedir um novo link</Link>
        )}
        <Button type="submit" disabled={loading}>{loading ? 'Salvando...' : 'Salvar nova senha'}</Button>
      </form>
    </div>
  )
}

export default ResetPassword
