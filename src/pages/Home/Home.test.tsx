import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from '../../test/renderApp'
import { fakeJwt, inSeconds } from '../../test/jwt'
import { setRole, setToken, setUserId } from '../../utils/token'
import * as auth from '../../services/auth.service'

vi.mock('../../services/auth.service', () => ({ login: vi.fn(), register: vi.fn(), logout: vi.fn() }))

// Imita o auth.service de verdade: salva a sessão e devolve a resposta da API.
function apiLogsInAs(role: string) {
  return async () => {
    const access_token = fakeJwt({ sub: 7, exp: inSeconds(3600) })
    setToken(access_token); setRole(role); setUserId(7)
    return { access_token, user: { id: 7, userType: role } } as never
  }
}

beforeEach(() => vi.resetAllMocks())

describe('tela de entrada', () => {
  it('cadastro é só de atleta: sem escolha de perfil', async () => {
    renderApp('/')
    expect(screen.getByRole('heading', { name: 'Cadastre-se' })).toBeInTheDocument()
    expect(screen.queryByText('Selecione sua função')).not.toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Professor' })).not.toBeInTheDocument()
    expect(screen.getByPlaceholderText(/curso/i)).toBeInTheDocument()
  })

  it('cadastro envia userType aluno e abre o painel do atleta', async () => {
    vi.mocked(auth.register).mockImplementation(apiLogsInAs('aluno'))
    const user = userEvent.setup()
    renderApp('/')
    await user.type(screen.getByPlaceholderText('Nome'), 'Ana')
    await user.type(screen.getByPlaceholderText('Email'), 'ana@x.com')
    await user.type(screen.getByPlaceholderText('Telefone'), '1499')
    await user.type(screen.getByPlaceholderText('Senha'), 'secret1')
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(auth.register).toHaveBeenCalledWith(expect.objectContaining({ email: 'ana@x.com', userType: 'aluno' }))
    expect(await screen.findByText('painel do atleta')).toBeInTheDocument()
  })

  it('login de professor abre o painel do professor', async () => {
    vi.mocked(auth.login).mockImplementation(apiLogsInAs('professor'))
    const user = userEvent.setup()
    renderApp('/')
    await user.click(screen.getByText(/entrar/i, { selector: 'span' }))
    await user.type(screen.getByPlaceholderText('Email'), 'prof@x.com')
    await user.type(screen.getByPlaceholderText('Senha'), 'secret1')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('painel do professor')).toBeInTheDocument()
  })

  it('senha errada mostra o erro da API e continua no login', async () => {
    vi.mocked(auth.login).mockRejectedValue(new Error('Credenciais inválidas'))
    const user = userEvent.setup()
    renderApp('/')
    await user.click(screen.getByText(/entrar/i, { selector: 'span' }))
    await user.type(screen.getByPlaceholderText('Email'), 'x@x.com')
    await user.type(screen.getByPlaceholderText('Senha'), 'errada')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Credenciais inválidas')).toBeInTheDocument()
    expect(screen.queryByText(/sessão expirou/i)).not.toBeInTheDocument()
    expect(screen.getByTestId('where').textContent).toBe('/')
  })
})
