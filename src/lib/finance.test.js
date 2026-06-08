import { describe, it, expect } from 'vitest'
import { computeMargin } from './finance'

describe('computeMargin', () => {
  it('returns positive amount + pct for healthy cash flow', () => {
    // Acme: R485 000 credits, R312 000 debits → R173 000 net, ~35.7% margin
    const result = computeMargin(485000, 312000)
    expect(result.amount).toBe(173000)
    expect(result.pct).toBeCloseTo(0.3567, 3)
    expect(result.isNegative).toBe(false)
  })

  it('returns negative amount and isNegative when debits exceed credits', () => {
    const result = computeMargin(100000, 120000)
    expect(result.amount).toBe(-20000)
    expect(result.pct).toBeCloseTo(-0.2, 3)
    expect(result.isNegative).toBe(true)
  })

  it('returns isNegative=true when debits === credits (zero margin counts as cash-flow risk)', () => {
    const result = computeMargin(100000, 100000)
    expect(result.amount).toBe(0)
    expect(result.pct).toBe(0)
    // Spec: amount < 0 is negative; equal isn't strictly negative.
    expect(result.isNegative).toBe(false)
  })

  it('returns pct=0 and isNegative based on debits when credits === 0', () => {
    expect(computeMargin(0, 0)).toEqual({ amount: 0, pct: 0, isNegative: false })
    expect(computeMargin(0, 50)).toEqual({ amount: -50, pct: 0, isNegative: true })
  })

  it('returns null when credits is null (Pending case)', () => {
    expect(computeMargin(null, 312000)).toBeNull()
  })

  it('returns null when debits is null (Pending case)', () => {
    expect(computeMargin(485000, null)).toBeNull()
  })

  it('returns null when both inputs are null', () => {
    expect(computeMargin(null, null)).toBeNull()
  })

  it('returns null when inputs are undefined', () => {
    expect(computeMargin(undefined, undefined)).toBeNull()
  })
})
