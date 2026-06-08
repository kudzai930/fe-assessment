/**
 * Net cash flow + margin % for the financial snapshot.
 * Returns null when either input is missing (Pending case).
 */
export function computeMargin(credits, debits) {
  if (credits == null || debits == null) return null

  const amount = credits - debits

  if (credits === 0) {
    return { amount, pct: 0, isNegative: debits > 0 }
  }

  return {
    amount,
    pct: amount / credits,
    isNegative: amount < 0,
  }
}
