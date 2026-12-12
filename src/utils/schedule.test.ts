import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatPace, formatSeconds, formatSessionDate, nextSessions, parseISODate, toISODate, vacancyRangeError, weekdayIndex } from './schedule'

describe('weekdayIndex', () => {
  it('aceita nome completo, sem acento e com maiúsculas', () => {
    expect(weekdayIndex('terça-feira')).toBe(2)
    expect(weekdayIndex('terca')).toBe(2)
    expect(weekdayIndex('Sábado')).toBe(6)
    expect(weekdayIndex('domingo')).toBe(0)
  })

  it('devolve undefined para texto que não é dia', () => {
    expect(weekdayIndex('feriado')).toBeUndefined()
  })
})

describe('datas ISO', () => {
  it('ida e volta sem pular de dia por fuso', () => {
    expect(toISODate(parseISODate('2026-03-01'))).toBe('2026-03-01')
    expect(toISODate(parseISODate('2026-12-31'))).toBe('2026-12-31')
  })
})

describe('agenda relativa a hoje', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 14, 9)) // segunda-feira, 14/12/2026
  })
  afterEach(() => vi.useRealTimers())

  it('nextSessions lista as próximas datas do treino, incluindo hoje', () => {
    expect(nextSessions({ weekdays: ['segunda', 'quarta'] }, 3)).toEqual(['2026-12-14', '2026-12-16', '2026-12-21'])
  })

  it('nextSessions sem dias válidos devolve lista vazia', () => {
    expect(nextSessions({ weekdays: ['feriado'] })).toEqual([])
  })

  it('formatSessionDate usa Hoje e Amanhã', () => {
    expect(formatSessionDate('2026-12-14')).toBe('Hoje')
    expect(formatSessionDate('2026-12-15')).toBe('Amanhã')
    expect(formatSessionDate('2026-12-18')).toMatch(/18\/12/)
  })
})

describe('formatSeconds', () => {
  it('minutos e horas', () => {
    expect(formatSeconds(59)).toBe('0min')
    expect(formatSeconds(25 * 60)).toBe('25min')
    expect(formatSeconds(3600 + 5 * 60)).toBe('1h 5min')
  })
})

describe('formatPace', () => {
  it('formata segundos por km', () => {
    expect(formatPace(332)).toBe('5:32 /km')
    expect(formatPace(300)).toBe('5:00 /km')
  })

  it('arredondamento não gera ":60"', () => {
    expect(formatPace(359.6)).toBe('6:00 /km')
  })

  it('sem ritmo mostra travessão', () => {
    expect(formatPace(null)).toBe('—')
    expect(formatPace(0)).toBe('—')
    expect(formatPace(Infinity)).toBe('—')
  })
})

describe('vacancyRangeError', () => {
  it('acusa mínimo maior que o máximo', () => {
    expect(vacancyRangeError('10', '5')).toMatch(/mínimo de alunos \(10\)/)
  })
  it('aceita faixa válida ou campos em branco', () => {
    expect(vacancyRangeError('2', '12')).toBeNull()
    expect(vacancyRangeError('', '12')).toBeNull()
  })
})
