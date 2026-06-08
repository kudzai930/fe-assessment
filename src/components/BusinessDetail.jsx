import React from 'react'
import { useBusinesses } from '@/hooks/useBusinesses'
import { useBusinessDetail } from '@/hooks/useBusinessDetail'
import { DetailHeader } from './DetailHeader'
import { ScoreSection } from './ScoreSection'
import { ScoreBreakdown } from './ScoreBreakdown'
import { FinancialSnapshot } from './FinancialSnapshot'
import { DetailSkeleton } from './DetailSkeleton'
import { SectionError } from './SectionError'

export function BusinessDetail({ businessId }) {
  const { data: businesses } = useBusinesses()
  const business = businesses?.find((b) => b.id === businessId)
  const { data, isLoading, error, refetch } = useBusinessDetail(businessId)

  if (isLoading) return <DetailSkeleton />

  if (error || !data?.assessment) {
    return (
      <div className="p-6">
        <SectionError
          message={`Couldn't load assessment for ${business?.name ?? `business ${businessId}`}.`}
          onRetry={refetch}
        />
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
        onRetry={refetch}
      />
      <ScoreBreakdown
        scoreItems={scoreItems.data}
        scoreItemsError={scoreItems.error}
        onRetry={refetch}
      />
      <FinancialSnapshot
        bankStatement={bankStatement.data}
        bankStatementError={bankStatement.error}
        onRetry={refetch}
      />
    </div>
  )
}
