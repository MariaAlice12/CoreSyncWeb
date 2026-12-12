import { useEffect } from 'react'
import './style.css'

interface ErrorBannerProps {
  message: string
  onClose: () => void
  /** Some sozinho depois deste tempo (ms). */
  timeout?: number
}

/**
 * Erro de uma ação, fixo no alto da tela: aparece onde a pessoa está olhando,
 * mesmo com a página rolada, e some sozinho ou no ×.
 */
function ErrorBanner({ message, onClose, timeout = 8000 }: ErrorBannerProps) {
  useEffect(() => {
    if (!message) return
    const id = setTimeout(onClose, timeout)
    return () => clearTimeout(id)
  }, [message, onClose, timeout])

  if (!message) return null
  return (
    <div className="error-banner" role="alert">
      <span>{message}</span>
      <button className="error-banner__close" aria-label="Fechar aviso" onClick={onClose}>
        ×
      </button>
    </div>
  )
}

export default ErrorBanner
