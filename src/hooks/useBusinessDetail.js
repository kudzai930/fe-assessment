import { useQuery } from '@tanstack/react-query'
import {
  getAssessmentByBusinessId,
  getCreditReport,
  getBankStatement,
  getScoreItems,
} from '@/api'

export const businessDetailKey = (businessId) => ['business', businessId, 'detail']

// Settles each downstream fetch independently so one failing endpoint
// surfaces as a per-section error without taking the others down.
function settle(promise) {
  return promise.then(
    (data) => ({ data, error: null }),
    (error) => ({ data: null, error }),
  )
}

export async function loadBusinessDetail(businessId) {
  const assessment = await getAssessmentByBusinessId(businessId)
  if (!assessment) {
    return {
      assessment: null,
      creditReport: { data: null, error: null },
      bankStatement: { data: null, error: null },
      scoreItems: { data: null, error: null },
    }
  }

  const [creditReport, bankStatement, scoreItems] = await Promise.all([
    settle(getCreditReport(assessment.id)),
    settle(getBankStatement(assessment.id)),
    settle(getScoreItems(assessment.id)),
  ])

  return { assessment, creditReport, bankStatement, scoreItems }
}

export function useBusinessDetail(businessId) {
  return useQuery({
    queryKey: businessDetailKey(businessId),
    queryFn: () => loadBusinessDetail(businessId),
    enabled: businessId != null,
  })
}
