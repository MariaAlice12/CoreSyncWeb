import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { loginAs, renderApp } from '../../test/renderApp'

const where = () => screen.getByTestId('where').textContent

describe('rotas protegidas', () => {
  it('sem login vai para o formulário de login', () => {
    renderApp('/dashboard/admin')
    expect(where()).toBe('/')
    expect(screen.getByRole('heading', { name: /bem-vindo/i })).toBeInTheDocument()
  })

  it('cada perfil abre o próprio painel', () => {
    loginAs('aluno')
    renderApp('/dashboard/atleta')
    expect(screen.getByText('painel do atleta')).toBeInTheDocument()
  })

  it('/dashboard manda para o painel do perfil', () => {
    loginAs('professor')
    renderApp('/dashboard')
    expect(where()).toBe('/dashboard/professor')
  })

  it('aluno não abre o painel do admin e vê o aviso', () => {
    loginAs('aluno')
    renderApp('/dashboard/admin')
    expect(where()).toBe('/dashboard/atleta')
    expect(screen.getByRole('alert')).toHaveTextContent(/não tem acesso/i)
  })

  it('aluno não abre criar treino; professor e admin abrem', () => {
    loginAs('aluno')
    const { unmount } = renderApp('/criar-treino')
    expect(where()).toBe('/dashboard/atleta')
    unmount()
    for (const role of ['professor', 'admin']) {
      loginAs(role)
      const r = renderApp('/criar-treino')
      expect(screen.getByText('criar treino')).toBeInTheDocument()
      r.unmount()
    }
  })

  it('página comum a todos abre para qualquer perfil logado', () => {
    loginAs('aluno')
    renderApp('/perfil')
    expect(screen.getByText('perfil')).toBeInTheDocument()
  })

  it('papel desconhecido é tratado como sem login', () => {
    loginAs('hacker')
    renderApp('/dashboard')
    expect(where()).toBe('/')
  })

  it('token vencido: login com aviso de sessão expirada', () => {
    loginAs('aluno', -60)
    renderApp('/dashboard/atleta')
    expect(where()).toBe('/')
    expect(screen.getByText(/sua sessão expirou/i)).toBeInTheDocument()
  })

  it('logado abrindo a tela inicial vai direto para o painel', () => {
    loginAs('admin')
    renderApp('/')
    expect(where()).toBe('/dashboard/admin')
  })
})

describe('página 404', () => {
  it('URL inexistente mostra a 404 com volta para o início', () => {
    renderApp('/nao-existe')
    expect(screen.getByRole('heading', { name: /página não encontrada/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /página inicial/i })).toBeInTheDocument()
  })

  it('logado, a 404 oferece voltar ao painel', () => {
    loginAs('aluno')
    renderApp('/treinos/123/xyz')
    expect(screen.getByRole('button', { name: /voltar ao painel/i })).toBeInTheDocument()
  })
})
