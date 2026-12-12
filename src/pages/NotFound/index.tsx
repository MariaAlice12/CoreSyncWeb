import { useNavigate } from 'react-router-dom'
// Mesmo fundo e cartão da tela de entrada
import '../Home/style.css'
import './style.css'
import Button from '../../components/Button'
import { useAuth } from '../../contexts/auth'

/** URL que não corresponde a nenhuma rota do app. */
function NotFound() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  return (
    <div className="page">
      <div className="auth-card not-found">
        <span className="not-found__code">404</span>
        <h1>Página não encontrada</h1>
        <p className="not-found__text">O endereço que você abriu não existe ou foi alterado.</p>
        <Button onClick={() => navigate(isAuthenticated ? '/dashboard' : '/')}>
          {isAuthenticated ? 'Voltar ao painel' : 'Ir para a página inicial'}
        </Button>
      </div>
    </div>
  )
}

export default NotFound
