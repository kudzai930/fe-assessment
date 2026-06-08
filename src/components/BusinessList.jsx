import React from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { useBusinessRows } from '@/hooks/useBusinessRows'
import { cn } from '@/lib/utils'

export function BusinessList({ selectedBusinessId, onSelect }) {
  const { rows, isLoading, error } = useBusinessRows()

  if (isLoading) return <ListSkeleton />

  if (error) {
    return (
      <div className="p-5 text-sm text-destructive">
        Couldn't load businesses. {error.message}
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[40%]">Business</TableHead>
          <TableHead>Industry</TableHead>
          <TableHead className="w-[80px] text-right">Score</TableHead>
          <TableHead className="w-[180px]">Attention</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ business, creditReport, attention }) => {
          const isSelected = business.id === selectedBusinessId
          return (
            <TableRow
              key={business.id}
              onClick={() => onSelect(business.id)}
              data-state={isSelected ? 'selected' : undefined}
              className={cn(
                'cursor-pointer transition-colors',
                'border-l-4 border-l-transparent',
                isSelected && 'border-l-primary bg-primary/5 hover:bg-primary/5',
              )}
            >
              <TableCell className="font-semibold text-primary">
                {business.name}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {business.industry}
              </TableCell>
              <TableCell className="text-right">
                <ScoreCell creditReport={creditReport} />
              </TableCell>
              <TableCell>
                <AttentionBadge attention={attention} />
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

function ScoreCell({ creditReport }) {
  if (creditReport == null || creditReport.score == null) {
    return <span className="text-muted-foreground">—</span>
  }
  return (
    <span className={cn('font-semibold tabular-nums', riskBandTextClass(creditReport.riskBand))}>
      {creditReport.score}
    </span>
  )
}

function AttentionBadge({ attention }) {
  if (attention.state === 'clean') return null
  const isUrgent = attention.state === 'urgent'
  return (
    <div className="flex items-start gap-2">
      <span
        aria-hidden="true"
        className={cn(
          'mt-[6px] inline-block h-2 w-2 shrink-0 rounded-full',
          isUrgent ? 'bg-urgent' : 'bg-review',
        )}
      />
      <div className="flex flex-col leading-tight">
        <span className={cn('text-xs font-semibold', isUrgent ? 'text-urgent' : 'text-foreground')}>
          {isUrgent ? 'Urgent' : 'Review'}
        </span>
        <span className="text-xs text-muted-foreground">{attention.reason}</span>
      </div>
    </div>
  )
}

function riskBandTextClass(riskBand) {
  switch (riskBand) {
    case 'Low':
      return 'text-clean'
    case 'Medium':
      return 'text-review'
    case 'High':
      return 'text-urgent'
    default:
      return 'text-muted-foreground'
  }
}

function ListSkeleton() {
  return (
    <div className="space-y-2 p-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  )
}
