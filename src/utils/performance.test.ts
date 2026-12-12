import { describe, expect, it } from 'vitest'
import { activitySummary, formatMetric, ratingStars } from './performance'
import type { SessionActivity } from '../types'

const activity: SessionActivity = {
  id: 1, stravaId: '1', name: 'Corrida', type: 'Run', distance: 3000, movingTime: 1500,
  pace: 500, averageHeartrate: 141.6, startDate: '2026-12-14T10:00:00Z',
}

describe('performance', () => {
  it('ratingStars completa até 5 estrelas', () => {
    expect(ratingStars(3)).toBe('★★★☆☆')
    expect(ratingStars(5)).toBe('★★★★★')
    expect(ratingStars(null)).toBe('')
  })

  it('formatMetric com e sem unidade', () => {
    expect(formatMetric({ name: 'Tempo', value: 24.5, unit: 'min' })).toBe('Tempo: 24,5 min')
    expect(formatMetric({ name: 'Séries', value: 4 })).toBe('Séries: 4')
  })

  it('activitySummary junta distância, ritmo e FC', () => {
    expect(activitySummary(activity)).toBe('3 km · 8:20 /km · 142 bpm')
  })

  it('activitySummary sem distância mostra o tempo', () => {
    expect(activitySummary({ ...activity, distance: 0, pace: null, averageHeartrate: null })).toBe('25min')
  })
})
