import { describe, expect, it } from 'vitest'
import { bracketLabel, toDateTimeLocal } from './events'

describe('toDateTimeLocal', () => {
  it('mostra a hora local, não a de UTC', () => {
    const local = new Date(2027, 1, 20, 10, 0)
    expect(toDateTimeLocal(local.toISOString())).toBe('2027-02-20T10:00')
  })

  it('ida e volta não desloca o horário', () => {
    const value = '2027-02-20T10:00'
    expect(toDateTimeLocal(new Date(value).toISOString())).toBe(value)
  })

  it('vazio ou inválido vira campo em branco', () => {
    expect(toDateTimeLocal(null)).toBe('')
    expect(toDateTimeLocal('xyz')).toBe('')
  })
})

describe('bracketLabel', () => {
  it('traduz o tipo de chave', () => {
    expect(bracketLabel('round-robin')).toBe('Todos contra todos')
  })
})
