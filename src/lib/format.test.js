import { describe, it, expect } from 'vitest'
import { formatZAR } from './format'

describe('formatZAR', () => {
  it('formats a typical amount with en-ZA grouping and no decimals', () => {
    // en-ZA uses non-breaking space as thousands separator
    const formatted = formatZAR(485000)
    expect(formatted).toMatch(/^R\s*485\s?000$/)
  })

  it('formats zero as R 0', () => {
    expect(formatZAR(0)).toMatch(/^R\s*0$/)
  })

  it('formats negative values with a leading minus', () => {
    const formatted = formatZAR(-20000)
    expect(formatted).toMatch(/^-?R?-?\s*20\s?000$/)
    expect(formatted.startsWith('-')).toBe(true)
  })

  it('drops fractional digits (maximumFractionDigits: 0)', () => {
    expect(formatZAR(1234.99)).toMatch(/1\s?235/)
  })

  it('returns "—" for null', () => {
    expect(formatZAR(null)).toBe('—')
  })

  it('returns "—" for undefined', () => {
    expect(formatZAR(undefined)).toBe('—')
  })
})
