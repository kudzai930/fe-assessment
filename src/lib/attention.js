/**
 * Decide the analyst-attention state for an assessment.
 * Precedence is first-match-wins, top-down:
 *   1. Pending assessment              → review  / "Assessment pending"
 *   2. Thin credit file                → urgent  / "Limited credit history"
 *   3. High risk band                  → urgent  / "High risk profile"
 *   4. Negative cash flow              → urgent  / "Negative cash flow"
 *   5. Any score category below 50     → review  / "<lowest category> below threshold"
 *   6. Otherwise                       → clean   / null
 */
export function computeAttentionState(creditReport, bankStatement, scoreItems, assessment) {
  if (assessment?.status === 'Pending') {
    return { state: 'review', reason: 'Assessment pending' }
  }

  if (creditReport?.isThinFile === true) {
    return { state: 'urgent', reason: 'Limited credit history' }
  }

  if (creditReport?.riskBand === 'High') {
    return { state: 'urgent', reason: 'High risk profile' }
  }

  if (
    bankStatement &&
    bankStatement.totalDebits != null &&
    bankStatement.totalCredits != null &&
    bankStatement.totalDebits >= bankStatement.totalCredits
  ) {
    return { state: 'urgent', reason: 'Negative cash flow' }
  }

  const lowest = lowestBelowThreshold(scoreItems, 50)
  if (lowest) {
    return { state: 'review', reason: `${lowest.category} below threshold` }
  }

  return { state: 'clean', reason: null }
}

function lowestBelowThreshold(scoreItems, threshold) {
  if (!Array.isArray(scoreItems) || scoreItems.length === 0) return null
  let lowest = null
  for (const item of scoreItems) {
    if (item?.score == null) continue
    if (item.score >= threshold) continue
    if (lowest == null || item.score < lowest.score) lowest = item
  }
  return lowest
}
