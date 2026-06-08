import { describe, it, expect } from 'vitest'
import { computeAttentionState } from './attention'

const pendingAssessment = { id: 105, businessId: 5, status: 'Pending' }
const completeAssessment = { id: 101, businessId: 1, status: 'Complete' }

const thinFileReport = { score: 384, riskBand: 'High', isThinFile: true }
const highRiskReport = { score: 384, riskBand: 'High', isThinFile: false }
const mediumReport = { score: 612, riskBand: 'Medium', isThinFile: false }
const lowReport = { score: 741, riskBand: 'Low', isThinFile: false }

const healthyCashFlow = { totalCredits: 485000, totalDebits: 312000, monthsAnalysed: 3 }
const negativeCashFlow = { totalCredits: 100000, totalDebits: 120000, monthsAnalysed: 3 }
const breakEvenCashFlow = { totalCredits: 100000, totalDebits: 100000, monthsAnalysed: 3 }

const strongScores = [
  { category: 'Payment History', score: 88 },
  { category: 'Credit Utilisation', score: 80 },
  { category: 'Business Age', score: 91 },
  { category: 'Cash Flow', score: 82 },
]
const oneWeakScore = [
  { category: 'Payment History', score: 68 },
  { category: 'Credit Utilisation', score: 42 },
  { category: 'Business Age', score: 72 },
  { category: 'Cash Flow', score: 61 },
]
const twoWeakScores = [
  { category: 'Payment History', score: 32 },
  { category: 'Credit Utilisation', score: 28 },
  { category: 'Business Age', score: 70 },
  { category: 'Cash Flow', score: 22 },
]

describe('computeAttentionState — precedence rules', () => {
  it('rule 1: Pending assessment → review / "Assessment pending"', () => {
    // Pending wins even when downstream signals are bad (or absent)
    const result = computeAttentionState(null, null, null, pendingAssessment)
    expect(result).toEqual({ state: 'review', reason: 'Assessment pending' })
  })

  it('rule 2: thin file → urgent / "Limited credit history"', () => {
    const result = computeAttentionState(thinFileReport, healthyCashFlow, strongScores, completeAssessment)
    expect(result).toEqual({ state: 'urgent', reason: 'Limited credit history' })
  })

  it('rule 3: high risk (not thin) → urgent / "High risk profile"', () => {
    const result = computeAttentionState(highRiskReport, healthyCashFlow, strongScores, completeAssessment)
    expect(result).toEqual({ state: 'urgent', reason: 'High risk profile' })
  })

  it('rule 4: negative cash flow → urgent / "Negative cash flow"', () => {
    const result = computeAttentionState(mediumReport, negativeCashFlow, strongScores, completeAssessment)
    expect(result).toEqual({ state: 'urgent', reason: 'Negative cash flow' })
  })

  it('rule 4: break-even cash flow (debits === credits) also triggers Negative cash flow', () => {
    const result = computeAttentionState(mediumReport, breakEvenCashFlow, strongScores, completeAssessment)
    expect(result).toEqual({ state: 'urgent', reason: 'Negative cash flow' })
  })

  it('rule 5: one category below 50 → review / "<that category> below threshold"', () => {
    const result = computeAttentionState(mediumReport, healthyCashFlow, oneWeakScore, completeAssessment)
    expect(result).toEqual({ state: 'review', reason: 'Credit Utilisation below threshold' })
  })

  it('rule 5: multiple categories below 50 → reason names the LOWEST-scoring one', () => {
    // twoWeakScores has 32, 28, 22 below 50 — lowest is Cash Flow (22)
    const result = computeAttentionState(mediumReport, healthyCashFlow, twoWeakScores, completeAssessment)
    expect(result).toEqual({ state: 'review', reason: 'Cash Flow below threshold' })
  })

  it('rule 6: none of the above → clean / null', () => {
    const result = computeAttentionState(lowReport, healthyCashFlow, strongScores, completeAssessment)
    expect(result).toEqual({ state: 'clean', reason: null })
  })
})

describe('computeAttentionState — precedence ordering', () => {
  it('thin file beats high risk (score itself is unreliable when file is thin)', () => {
    // thinFileReport has riskBand: 'High' AND isThinFile: true.
    // The reason must surface thin-file, not high-risk.
    const result = computeAttentionState(thinFileReport, healthyCashFlow, strongScores, completeAssessment)
    expect(result.reason).toBe('Limited credit history')
  })

  it('high risk beats negative cash flow', () => {
    const result = computeAttentionState(highRiskReport, negativeCashFlow, strongScores, completeAssessment)
    expect(result.reason).toBe('High risk profile')
  })

  it('negative cash flow beats low individual category', () => {
    const result = computeAttentionState(mediumReport, negativeCashFlow, oneWeakScore, completeAssessment)
    expect(result.reason).toBe('Negative cash flow')
  })

  it('pending beats everything (even with downstream signals that would otherwise fire)', () => {
    const result = computeAttentionState(thinFileReport, negativeCashFlow, twoWeakScores, pendingAssessment)
    expect(result).toEqual({ state: 'review', reason: 'Assessment pending' })
  })
})

describe('computeAttentionState — defensive null handling', () => {
  it('handles missing credit report (Pending case where rule 1 already fires)', () => {
    const result = computeAttentionState(null, null, null, pendingAssessment)
    expect(result.state).toBe('review')
  })

  it('handles empty scoreItems array gracefully → clean', () => {
    const result = computeAttentionState(lowReport, healthyCashFlow, [], completeAssessment)
    expect(result).toEqual({ state: 'clean', reason: null })
  })

  it('ignores scoreItems with null score in lowest-category search', () => {
    const mixed = [
      { category: 'Payment History', score: null },
      { category: 'Credit Utilisation', score: 30 },
      { category: 'Business Age', score: 80 },
    ]
    const result = computeAttentionState(mediumReport, healthyCashFlow, mixed, completeAssessment)
    expect(result.reason).toBe('Credit Utilisation below threshold')
  })

  it('skips cash flow rule when totalDebits/totalCredits are null', () => {
    const nullBankStatement = { totalCredits: null, totalDebits: null, monthsAnalysed: null }
    const result = computeAttentionState(lowReport, nullBankStatement, strongScores, completeAssessment)
    expect(result.state).toBe('clean')
  })
})
