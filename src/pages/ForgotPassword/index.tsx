import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../Home/style.css'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { forgotPassword } from '../../services/auth.service'

/** Pede por e-mail o link para criar uma nova senha. */
function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { message } = await forgotPassword(email.trim())
      setSent(message)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar o pedido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Esqueci minha senha</h1>
        {sent ? (
          <>
            <p className="form-info">{sent}</p>
            <p className="auth-card__hint">O link vale por 1 hora. Confira também a caixa de spam.</p>
          </>
        ) : (
          <>
            <p className="auth-card__hint">Informe o e-mail da sua conta e enviaremos um link para criar uma nova senha.</p>
            <Input name="email" type="email" placeholder="Email" required value={email} onChange={e => setEmail(e.target.value)} />
            {error && <p className="form-error">{error}</p>}
            <Button type="submit" disabled={loading}>{loading ? 'Enviando...' : 'Enviar link'}</Button>
          </>
        )}
        <Link className="auth-card__link" to="/" state={{ login: true }}>Voltar para o login</Link>
      </form>
    </div>
  )
}

export default ForgotPassword
