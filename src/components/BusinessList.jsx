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
      <div className="p-6 text-sm text-urgent">
        Couldn't load businesses. {error.message}
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-b border-border hover:bg-transparent">
          <TableHead className="w-[46%] py-3 pl-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Business
          </TableHead>
          <TableHead className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Sector
          </TableHead>
          <TableHead className="w-[64px] text-right text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Score
          </TableHead>
          <TableHead className="w-[150px] pr-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Flag
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ business, creditReport, attention }, index) => {
          const isSelected = business.id === selectedBusinessId
          return (
            <TableRow
              key={business.id}
              onClick={() => onSelect(business.id)}
              data-state={isSelected ? 'selected' : undefined}
              className={cn(
                'group cursor-pointer border-b border-border/50 transition-colors',
                'hover:bg-accent/30',
                isSelected && 'bg-gold/[0.07] hover:bg-gold/[0.08]',
              )}
            >
              <TableCell
                className={cn(
                  'py-5 pl-5',
                  'border-l-[3px]',
                  isSelected ? 'border-l-gold' : 'border-l-transparent',
                )}
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-[11px] tabular-nums text-muted-foreground/60">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display text-[15px] font-medium leading-tight text-primary">
                    {business.name}
                  </span>
                </div>
              </TableCell>
              <TableCell className="py-5 text-sm italic text-muted-foreground">
                {business.industry}
              </TableCell>
              <TableCell className="py-5 text-right">
                <ScoreCell creditReport={creditReport} />
              </TableCell>
              <TableCell className="py-5 pr-5">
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
    return (
      <span className="font-display text-2xl font-light text-muted-foreground/60">—</span>
    )
  }
  return (
    <span
      className={cn(
        'font-display text-2xl font-medium tabular-nums leading-none',
        riskBandTextClass(creditReport.riskBand),
      )}
    >
      {creditReport.score}
    </span>
  )
}

function AttentionBadge({ attention }) {
  if (attention.state === 'clean') {
    return (
      <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground/55">
        Clean
      </span>
    )
  }
  const isUrgent = attention.state === 'urgent'
  return (
    <div className="flex flex-col gap-0.5 leading-tight">
      <span
        className={cn(
          'inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]',
          isUrgent ? 'text-urgent' : 'text-review',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'inline-block h-1.5 w-1.5 rounded-full',
            isUrgent ? 'bg-urgent' : 'bg-review',
          )}
        />
        {isUrgent ? 'Urgent' : 'Review'}
      </span>
      <span className="font-display text-[13px] italic leading-snug text-foreground/80">
        {attention.reason}
      </span>
    </div>
  )
}

function riskBandTextClass(riskBand) {
  switch (riskBand) {
    case 'Low': return 'text-clean'
    case 'Medium': return 'text-review'
    case 'High': return 'text-urgent'
    default: return 'text-muted-foreground'
  }
}

function ListSkeleton() {
  return (
    <div className="space-y-3 p-6">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-none" />
      ))}
    </div>
  )
}
