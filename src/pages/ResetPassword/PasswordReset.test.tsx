import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { loginAs, renderApp } from '../../test/renderApp'
import { getToken } from '../../utils/token'
import * as auth from '../../services/auth.service'

vi.mock('../../services/auth.service', async importOriginal => ({
  ...(await importOriginal<typeof import('../../services/auth.service')>()),
  forgotPassword: vi.fn(),
  resetPassword: vi.fn(),
}))

const TOKEN = 'ab'.repeat(32)
const where = () => screen.getByTestId('where').textContent

beforeEach(() => vi.resetAllMocks())

describe('esqueci minha senha', () => {
  it('o login tem o link para a página', async () => {
    renderApp('/dashboard')
    await userEvent.setup().click(screen.getByRole('link', { name: /esqueci minha senha/i }))
    expect(where()).toBe('/esqueci-senha')
  })

  it('envia o e-mail e mostra a mensagem da API', async () => {
    vi.mocked(auth.forgotPassword).mockResolvedValue({ message: 'Se houver uma conta, enviamos o link.' })
    const user = userEvent.setup()
    renderApp('/esqueci-senha')
    await user.type(screen.getByPlaceholderText('Email'), ' ana@x.com ')
    await user.click(screen.getByRole('button', { name: 'Enviar link' }))
    expect(auth.forgotPassword).toHaveBeenCalledWith('ana@x.com')
    expect(await screen.findByText('Se houver uma conta, enviamos o link.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Enviar link' })).not.toBeInTheDocument()
  })
})

describe('redefinir senha', () => {
  it('link sem token válido mostra aviso e caminho para pedir outro', () => {
    renderApp('/redefinir-senha?token=123')
    expect(screen.getByRole('heading', { name: 'Link inválido' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /pedir um novo link/i })).toBeInTheDocument()
  })

  it('confere tamanho e confirmação antes de chamar a API', async () => {
    const user = userEvent.setup()
    renderApp(`/redefinir-senha?token=${TOKEN}`)
    await user.type(screen.getByPlaceholderText('Nova senha'), '123')
    await user.type(screen.getByPlaceholderText('Repita a nova senha'), '123')
    await user.click(screen.getByRole('button', { name: 'Salvar nova senha' }))
    expect(screen.getByText(/pelo menos 6 caracteres/)).toBeInTheDocument()
    await user.clear(screen.getByPlaceholderText('Nova senha'))
    await user.type(screen.getByPlaceholderText('Nova senha'), 'senha123')
    await user.click(screen.getByRole('button', { name: 'Salvar nova senha' }))
    expect(screen.getByText('As senhas não coincidem')).toBeInTheDocument()
    expect(auth.resetPassword).not.toHaveBeenCalled()
  })

  it('sucesso: sai da conta neste navegador e abre o login com aviso', async () => {
    loginAs('aluno')
    vi.mocked(auth.resetPassword).mockResolvedValue({ message: 'Senha redefinida. Entre com a nova senha.' })
    const user = userEvent.setup()
    renderApp(`/redefinir-senha?token=${TOKEN}`)
    await user.type(screen.getByPlaceholderText('Nova senha'), 'senha123')
    await user.type(screen.getByPlaceholderText('Repita a nova senha'), 'senha123')
    await user.click(screen.getByRole('button', { name: 'Salvar nova senha' }))
    expect(auth.resetPassword).toHaveBeenCalledWith(TOKEN, 'senha123')
    expect(await screen.findByText('Senha redefinida. Entre com a nova senha.')).toBeInTheDocument()
    expect(where()).toBe('/')
    expect(screen.getByRole('heading', { name: /bem-vindo/i })).toBeInTheDocument()
    expect(getToken()).toBeNull()
  })

  it('token expirado: mostra o erro e oferece pedir outro link', async () => {
    vi.mocked(auth.resetPassword).mockRejectedValue(new Error('Link inválido ou expirado. Peça um novo.'))
    const user = userEvent.setup()
    renderApp(`/redefinir-senha?token=${TOKEN}`)
    await user.type(screen.getByPlaceholderText('Nova senha'), 'senha123')
    await user.type(screen.getByPlaceholderText('Repita a nova senha'), 'senha123')
    await user.click(screen.getByRole('button', { name: 'Salvar nova senha' }))
    expect(await screen.findByText(/link inválido ou expirado/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /pedir um novo link/i })).toBeInTheDocument()
  })
})
