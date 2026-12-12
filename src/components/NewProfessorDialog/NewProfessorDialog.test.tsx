import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import NewProfessorDialog from '.'
import { createUser } from '../../services/user.service'

vi.mock('../../services/user.service', () => ({ createUser: vi.fn() }))

beforeEach(() => vi.resetAllMocks())

async function fillAndSubmit() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Nome'), 'Prof. Ana')
  await user.type(screen.getByLabelText('E-mail'), 'ana@x.com')
  await user.type(screen.getByLabelText('Telefone'), '1499')
  await user.type(screen.getByLabelText('Senha inicial'), 'secret1')
  await user.click(screen.getByRole('button', { name: 'Cadastrar' }))
}

describe('NewProfessorDialog', () => {
  it('cria o usuário como professor e devolve o criado', async () => {
    const created = { id: 5, name: 'Prof. Ana', userType: 'professor' }
    vi.mocked(createUser).mockResolvedValue(created as never)
    const onCreated = vi.fn()
    render(<NewProfessorDialog onCreated={onCreated} onClose={vi.fn()} />)
    await fillAndSubmit()
    expect(createUser).toHaveBeenCalledWith({
      name: 'Prof. Ana', email: 'ana@x.com', telephone: '1499', password: 'secret1',
      campus: undefined, userType: 'professor',
    })
    expect(onCreated).toHaveBeenCalledWith(created)
  })

  it('mostra o erro da API e não fecha', async () => {
    vi.mocked(createUser).mockRejectedValue(new Error('E-mail já cadastrado'))
    const onCreated = vi.fn()
    render(<NewProfessorDialog onCreated={onCreated} onClose={vi.fn()} />)
    await fillAndSubmit()
    expect(await screen.findByText('E-mail já cadastrado')).toBeInTheDocument()
    expect(onCreated).not.toHaveBeenCalled()
  })

  it('não envia com campos obrigatórios vazios', async () => {
    render(<NewProfessorDialog onCreated={vi.fn()} onClose={vi.fn()} />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(createUser).not.toHaveBeenCalled()
  })

  it('Cancelar fecha', async () => {
    const onClose = vi.fn()
    render(<NewProfessorDialog onCreated={vi.fn()} onClose={onClose} />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onClose).toHaveBeenCalled()
  })
})
