import React from 'react'
import { computeAttentionState } from '@/lib/attention'
import { cn } from '@/lib/utils'

export function DetailHeader({ business, assessment, creditReport, bankStatement, scoreItems }) {
  const attention = computeAttentionState(creditReport, bankStatement, scoreItems, assessment)
  const isPending = assessment?.status === 'Pending'

  return (
    <header className="detail-section relative overflow-hidden border-b border-border p-8" data-delay="0">
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow">
            Lula Credit File · No. {String(assessment?.id ?? '—').padStart(3, '0')}
          </p>
          <h2 className="mt-2 font-display text-[40px] font-medium leading-[1.05] tracking-tight text-primary">
            {business?.name}
          </h2>
          <span className="mt-3 block h-px w-10 bg-gold/70" aria-hidden="true" />
          <p className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
            <span className="font-mono text-[12px] tracking-wider">{business?.registrationNumber}</span>
            <span className="h-px w-6 bg-border" aria-hidden="true" />
            <span className="italic">{business?.industry}</span>
          </p>
        </div>

        <div className="flex flex-col items-end gap-2 text-right">
          <StatusTag isPending={isPending} />
          <AttentionTag attention={attention} />
        </div>
      </div>
    </header>
  )
}

function StatusTag({ isPending }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em]',
        isPending ? 'text-review' : 'text-clean',
      )}
    >
      <span
        aria-hidden="true"
        className={cn('inline-block h-1.5 w-1.5 rounded-full', isPending ? 'bg-review' : 'bg-clean')}
      />
      {isPending ? 'Pending' : 'Complete'}
    </span>
  )
}

function AttentionTag({ attention }) {
  if (attention.state === 'clean') {
    return (
      <span className="font-display text-sm italic text-muted-foreground">
        No flags raised
      </span>
    )
  }
  const isUrgent = attention.state === 'urgent'
  return (
    <div className="flex flex-col items-end leading-tight">
      <span
        className={cn(
          'text-[10px] font-semibold uppercase tracking-[0.18em]',
          isUrgent ? 'text-urgent' : 'text-review',
        )}
      >
        {isUrgent ? 'Urgent' : 'Review'}
      </span>
      <span className="font-display text-[15px] italic leading-snug text-foreground/80">
        {attention.reason}
      </span>
    </div>
  )
}
