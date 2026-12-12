import { describe, expect, it } from 'vitest'
import { filterByProfessor, professorsOf } from './professorFilter'
import type { Training } from '../types'

const t = (id: number, professor: { id: number; name: string } | null) => ({ id, professor }) as unknown as Training
const trainings = [t(1, { id: 10, name: 'Bruno' }), t(2, null), t(3, { id: 11, name: 'Ana' }), t(4, { id: 10, name: 'Bruno' })]

describe('filterByProfessor', () => {
  it("'' mostra todos", () => expect(filterByProfessor(trainings, '')).toHaveLength(4))
  it("'none' mostra só treinos sem professor", () =>
    expect(filterByProfessor(trainings, 'none').map(x => x.id)).toEqual([2]))
  it('id mostra os treinos daquele professor', () =>
    expect(filterByProfessor(trainings, '10').map(x => x.id)).toEqual([1, 4]))
})

describe('professorsOf', () => {
  it('sem repetição e em ordem alfabética, com extras', () => {
    expect(professorsOf(trainings, [{ id: 12, name: 'Ícaro' }])).toEqual([
      { id: 11, name: 'Ana' },
      { id: 10, name: 'Bruno' },
      { id: 12, name: 'Ícaro' },
    ])
  })
})
