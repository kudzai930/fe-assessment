import React from 'react'
import { useBusinesses } from '@/hooks/useBusinesses'
import { useBusinessDetail } from '@/hooks/useBusinessDetail'
import { DetailHeader } from './DetailHeader'
import { ScoreSection } from './ScoreSection'
import { ScoreBreakdown } from './ScoreBreakdown'
import { FinancialSnapshot } from './FinancialSnapshot'

export function BusinessDetail({ businessId }) {
  const { data: businesses } = useBusinesses()
  const business = businesses?.find((b) => b.id === businessId)
  const { data, isLoading, error } = useBusinessDetail(businessId)

  if (isLoading) {
    return <div className="p-6 text-sm text-muted-foreground">Loading…</div>
  }

  if (error || !data?.assessment) {
    return (
      <div className="p-6 text-sm text-destructive">
        Couldn't load assessment for {business?.name ?? `business ${businessId}`}.
      </div>
    )
  }

  const { assessment, creditReport, bankStatement, scoreItems } = data

  return (
    <div className="flex flex-col">
      <DetailHeader
        business={business}
        assessment={assessment}
        creditReport={creditReport.data}
        bankStatement={bankStatement.data}
        scoreItems={scoreItems.data}
      />
      <ScoreSection
        creditReport={creditReport.data}
        creditReportError={creditReport.error}
      />
      <ScoreBreakdown
        scoreItems={scoreItems.data}
        scoreItemsError={scoreItems.error}
      />
      <FinancialSnapshot
        bankStatement={bankStatement.data}
        bankStatementError={bankStatement.error}
      />
    </div>
  )
}
