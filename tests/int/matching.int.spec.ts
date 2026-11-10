import { describe, expect, it } from 'vitest'
import { locationMatches, match } from '@/lib/matching'

describe('client–vendor matching', () => {
  it('matches locations via aliases, NCR and states served', () => {
    expect(locationMatches('Gurgaon', 'Gurugram', '')).toBe(true)
    expect(locationMatches('Noida', 'Delhi', '')).toBe(true)
    expect(locationMatches('Pune', 'Mumbai', 'Pune, Nashik')).toBe(true)
    expect(locationMatches('Chennai', 'Delhi', 'Haryana')).toBe(false)
    expect(locationMatches('', 'Delhi', '')).toBe(false)
  })
  it('requires a shared service and ranks location higher', () => {
    expect(match({ services: [1] }, { services: [2] })).toBeNull()
    expect(match({ services: [1, 2], city: 'Delhi' }, { services: [{ id: 2 }], city: 'Gurugram' })).toEqual({ serviceIds: ['2'], city: true, score: 3 })
  })
})
