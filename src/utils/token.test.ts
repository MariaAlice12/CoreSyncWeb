import { describe, expect, it, vi } from 'vitest'
import { expireSession, getToken, isTokenExpired, SESSION_EXPIRED_EVENT, setRole, setToken, wasSessionExpired } from './token'
import { dashboardPath } from './roles'
import { fakeJwt, inSeconds } from '../test/jwt'

describe('isTokenExpired', () => {
  it('token com exp no futuro é válido', () => expect(isTokenExpired(fakeJwt({ exp: inSeconds(3600) }))).toBe(false))
  it('token com exp no passado está vencido', () => expect(isTokenExpired(fakeJwt({ exp: inSeconds(-1) }))).toBe(true))
  it('token sem exp é aceito (quem valida é a API)', () => expect(isTokenExpired(fakeJwt({ sub: 1 }))).toBe(false))
  it('token ilegível conta como vencido', () => expect(isTokenExpired('nao-e-um-jwt')).toBe(true))
})

describe('expireSession', () => {
  it('limpa a sessão, marca o aviso e avisa o app', () => {
    setToken('x'); setRole('aluno')
    const listener = vi.fn()
    window.addEventListener(SESSION_EXPIRED_EVENT, listener)
    expireSession()
    window.removeEventListener(SESSION_EXPIRED_EVENT, listener)
    expect(getToken()).toBeNull()
    expect(wasSessionExpired()).toBe(true)
    expect(listener).toHaveBeenCalledOnce()
  })

  it('sem sessão não faz nada (vários 401 ao mesmo tempo)', () => {
    const listener = vi.fn()
    window.addEventListener(SESSION_EXPIRED_EVENT, listener)
    expireSession()
    window.removeEventListener(SESSION_EXPIRED_EVENT, listener)
    expect(listener).not.toHaveBeenCalled()
    expect(wasSessionExpired()).toBe(false)
  })
})

describe('dashboardPath', () => {
  it('cada perfil tem o próprio painel', () => {
    expect(dashboardPath('aluno')).toBe('/dashboard/atleta')
    expect(dashboardPath('professor')).toBe('/dashboard/professor')
    expect(dashboardPath('admin')).toBe('/dashboard/admin')
  })
  it('papel ausente ou desconhecido não tem painel', () => {
    expect(dashboardPath(null)).toBeNull()
    expect(dashboardPath('hacker')).toBeNull()
    expect(dashboardPath('toString')).toBeNull()
  })
})
