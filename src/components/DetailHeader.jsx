import React from 'react'
import { Badge } from '@/components/ui/badge'
import { computeAttentionState } from '@/lib/attention'
import { cn } from '@/lib/utils'

export function DetailHeader({ business, assessment, creditReport, bankStatement, scoreItems }) {
  const attention = computeAttentionState(creditReport, bankStatement, scoreItems, assessment)
  const isPending = assessment?.status === 'Pending'

  return (
    <header className="border-b border-border p-6">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-primary">{business?.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {business?.registrationNumber} · {business?.industry}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <StatusPill isPending={isPending} />
          <AttentionPill attention={attention} />
        </div>
      </div>
    </header>
  )
}

function StatusPill({ isPending }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'font-medium',
        isPending
          ? 'border-review/40 bg-review/10 text-review'
          : 'border-clean/40 bg-clean/10 text-clean',
      )}
    >
      {isPending ? 'Pending' : 'Complete'}
    </Badge>
  )
}

function AttentionPill({ attention }) {
  if (attention.state === 'clean') {
    return (
      <Badge variant="outline" className="border-border bg-muted text-muted-foreground">
        No flags
      </Badge>
    )
  }
  const isUrgent = attention.state === 'urgent'
  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1.5 font-medium',
        isUrgent
          ? 'border-urgent/40 bg-urgent/10 text-urgent'
          : 'border-review/40 bg-review/10 text-review',
      )}
    >
      <span
        aria-hidden="true"
        className={cn('inline-block h-1.5 w-1.5 rounded-full', isUrgent ? 'bg-urgent' : 'bg-review')}
      />
      {isUrgent ? 'Urgent' : 'Review'} · {attention.reason}
    </Badge>
  )
}
