import { describe, expect, it } from 'vitest'
import { fitZoom, UKRAINE_BOUNDS } from './earthStyle'

describe('fitZoom', () => {
  it('fills the width or the height, whichever is tighter', () => {
    // The whole world is 512 px wide at zoom 0, so half of it is 1024 px wide at zoom 2.
    expect(fitZoom([0, -1, 180, 1], 1024, 5000)).toBeCloseTo(2)
    expect(fitZoom(UKRAINE_BOUNDS, 1400, 300)).toBeLessThan(fitZoom(UKRAINE_BOUNDS, 1400, 800))
  })

  it('still gives a usable zoom when the cards leave no room', () => {
    const zoom = fitZoom(UKRAINE_BOUNDS, -50, 10)
    expect(Number.isFinite(zoom)).toBe(true)
    expect(zoom).toBeGreaterThanOrEqual(1)
  })
})
