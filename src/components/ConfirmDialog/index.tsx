import type { ReactNode } from 'react'

interface ConfirmDialogProps {
  /** Texto da pergunta; deve dizer qual item será afetado. */
  message: ReactNode
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
  busy?: boolean
}

/** Confirmação das ações destrutivas, no lugar do confirm() do navegador. */
function ConfirmDialog({ message, confirmLabel, onConfirm, onCancel, busy }: ConfirmDialogProps) {
  return (
    <div className="confirm-overlay confirm-overlay--top" onClick={onCancel}>
      <div
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        onClick={e => e.stopPropagation()}
      >
        <p className="confirm-dialog__text">{message}</p>
        <div className="confirm-dialog__actions">
          <button className="confirm-btn confirm-btn--cancel" onClick={onCancel} disabled={busy}>
            Cancelar
          </button>
          <button className="confirm-btn confirm-btn--danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Aguarde...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
