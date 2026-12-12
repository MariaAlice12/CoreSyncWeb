import { useState } from 'react'
import { createUser } from '../../services/user.service'
import type { User } from '../../types'

const EMPTY = { name: '', email: '', telephone: '', password: '', campus: '' }

/**
 * Cadastro de professor pelo admin: o cadastro público só cria atletas.
 * Usa os estilos de diálogo do painel do admin (confirm-dialog / edit-form).
 */
function NewProfessorDialog({ onCreated, onClose }: { onCreated: (user: User) => void; onClose: () => void }) {
  const [values, setValues] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function set(field: keyof typeof EMPTY) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setValues(v => ({ ...v, [field]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const { campus, ...rest } = values
      const user = await createUser({ ...rest, campus: campus || undefined, userType: 'professor' })
      onCreated(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível cadastrar o professor')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="confirm-overlay">
      <form className="confirm-dialog confirm-dialog--form" onSubmit={handleSubmit}>
        <p className="confirm-dialog__title">Novo professor</p>
        <div className="edit-form">
          <label className="edit-form__label" htmlFor="np-name">Nome</label>
          <input id="np-name" className="edit-form__input" required value={values.name} onChange={set('name')} />
          <label className="edit-form__label" htmlFor="np-email">E-mail</label>
          <input id="np-email" className="edit-form__input" type="email" required value={values.email} onChange={set('email')} />
          <label className="edit-form__label" htmlFor="np-telephone">Telefone</label>
          <input id="np-telephone" className="edit-form__input" type="tel" required value={values.telephone} onChange={set('telephone')} />
          <label className="edit-form__label" htmlFor="np-password">Senha inicial</label>
          <input
            id="np-password"
            className="edit-form__input"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={values.password}
            onChange={set('password')}
          />
          <label className="edit-form__label" htmlFor="np-campus">Campus / unidade (opcional)</label>
          <input id="np-campus" className="edit-form__input" value={values.campus} onChange={set('campus')} />
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="confirm-dialog__actions">
          <button type="button" className="confirm-btn confirm-btn--cancel" onClick={onClose}>Cancelar</button>
          <button type="submit" className="confirm-btn confirm-btn--confirm" disabled={saving}>
            {saving ? 'Salvando...' : 'Cadastrar'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default NewProfessorDialog
