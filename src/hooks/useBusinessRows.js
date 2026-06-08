import { useQueries } from '@tanstack/react-query'
import { useBusinesses } from './useBusinesses'
import { businessDetailKey, loadBusinessDetail } from './useBusinessDetail'
import { computeAttentionState } from '@/lib/attention'

const ATTENTION_RANK = { urgent: 0, review: 1, clean: 2 }

/**
 * Joined view: each business with the data the list row needs
 * (score + risk band for the Score column, attention state for sorting
 * and the Attention column). Reuses `useBusinessDetail`'s query key so
 * clicking a row hits the cache instantly.
 */
export function useBusinessRows() {
  const businessesQuery = useBusinesses()
  const businesses = businessesQuery.data ?? []

  const detailQueries = useQueries({
    queries: businesses.map((b) => ({
      queryKey: businessDetailKey(b.id),
      queryFn: () => loadBusinessDetail(b.id),
    })),
  })

  const rows = businesses.map((business, i) => {
    const detail = detailQueries[i].data
    const creditReport = detail?.creditReport?.data ?? null
    const bankStatement = detail?.bankStatement?.data ?? null
    const scoreItems = detail?.scoreItems?.data ?? null
    const assessment = detail?.assessment ?? null

    const attention = detail
      ? computeAttentionState(creditReport, bankStatement, scoreItems, assessment)
      : { state: 'clean', reason: null }

    return { business, assessment, creditReport, attention }
  })

  rows.sort(
    (a, b) => ATTENTION_RANK[a.attention.state] - ATTENTION_RANK[b.attention.state],
  )

  return {
    rows,
    isLoading: businessesQuery.isLoading || detailQueries.some((q) => q.isLoading),
    error: businessesQuery.error ?? null,
  }
}
