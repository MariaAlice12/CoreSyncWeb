import { afterEach, describe, expect, it, vi } from 'vitest'
import request from './api'
import { getToken, setToken, wasSessionExpired } from '../utils/token'

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(body === undefined ? '' : JSON.stringify(body), { status, statusText: 'x' }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('request', () => {
  it('envia o token e devolve o JSON', async () => {
    setToken('abc')
    const fetchMock = mockFetch(200, { ok: 1 })
    await expect(request('/x')).resolves.toEqual({ ok: 1 })
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer abc')
  })

  it('resposta vazia vira undefined', async () => {
    mockFetch(200, undefined)
    await expect(request('/x', { method: 'DELETE' })).resolves.toBeUndefined()
  })

  it('erro usa a mensagem da API (inclusive lista de validação)', async () => {
    mockFetch(400, { message: ['nome obrigatório', 'e-mail inválido'] })
    await expect(request('/x')).rejects.toThrow('nome obrigatório\ne-mail inválido')
  })

  it('401 com token encerra a sessão', async () => {
    setToken('vencido')
    mockFetch(401, { message: 'Unauthorized' })
    await expect(request('/user')).rejects.toThrow('Unauthorized')
    expect(getToken()).toBeNull()
    expect(wasSessionExpired()).toBe(true)
  })

  it('401 no login (senha errada) não mexe na sessão', async () => {
    setToken('antigo')
    mockFetch(401, { message: 'Credenciais inválidas' })
    await expect(request('/auth/login', { method: 'POST' })).rejects.toThrow('Credenciais inválidas')
    expect(getToken()).toBe('antigo')
    expect(wasSessionExpired()).toBe(false)
  })
})
