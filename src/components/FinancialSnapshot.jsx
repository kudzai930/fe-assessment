import React from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { formatZAR } from '@/lib/format'
import { computeMargin } from '@/lib/finance'
import { SectionError } from './SectionError'
import { cn } from '@/lib/utils'

export function FinancialSnapshot({ bankStatement, bankStatementError, onRetry }) {
  return (
    <section className="p-6">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Financial snapshot
      </h3>

      {bankStatementError ? (
        <SectionError message="Couldn't load bank statement." onRetry={onRetry} />
      ) : bankStatement == null || bankStatement.totalCredits == null ? (
        <p className="text-sm text-muted-foreground">
          Bank statement analysis not yet available
        </p>
      ) : (
        <SnapshotBody bankStatement={bankStatement} />
      )}
    </section>
  )
}

function SnapshotBody({ bankStatement }) {
  const { totalCredits, totalDebits, monthsAnalysed } = bankStatement
  const margin = computeMargin(totalCredits, totalDebits)
  const isNegative = margin?.isNegative ?? false

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-3 gap-4">
        <Stat label="Credits" value={formatZAR(totalCredits)} />
        <Stat label="Debits" value={formatZAR(totalDebits)} />
        <Stat
          label="Net flow"
          value={formatZAR(margin?.amount)}
          tone={isNegative ? 'urgent' : 'clean'}
          extra={margin && <MarginPct margin={margin} />}
        />
      </dl>

      <StackedFlowBar
        totalCredits={totalCredits}
        totalDebits={totalDebits}
        isNegative={isNegative}
      />

      {monthsAnalysed != null && (
        <p className="text-xs text-muted-foreground">
          {monthsAnalysed} month{monthsAnalysed === 1 ? '' : 's'} analysed
        </p>
      )}
    </div>
  )
}

function Stat({ label, value, tone, extra }) {
  const toneClass =
    tone === 'urgent' ? 'text-urgent' : tone === 'clean' ? 'text-foreground' : 'text-foreground'
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={cn('mt-1 text-lg font-semibold tabular-nums', toneClass)}>
        {value}
      </dd>
      {extra && <div className="mt-0.5">{extra}</div>}
    </div>
  )
}

function MarginPct({ margin }) {
  const Icon = margin.isNegative ? ArrowDown : ArrowUp
  const pctText = `${(margin.pct * 100).toFixed(0)}%`
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs font-medium',
        margin.isNegative ? 'text-urgent' : 'text-clean',
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {pctText} margin
    </span>
  )
}

function StackedFlowBar({ totalCredits, totalDebits, isNegative }) {
  // Negative cash flow: render fully red — net flow portion is zero or negative,
  // so a debits-vs-net split is misleading. PRD Further Notes locks this choice.
  if (isNegative) {
    return (
      <div className="space-y-2">
        <div className="h-3 w-full overflow-hidden rounded-full bg-urgent" />
        <p className="text-xs text-urgent">
          Debits exceed credits — operating at a loss
        </p>
      </div>
    )
  }

  const debitsPct = totalCredits === 0 ? 0 : (totalDebits / totalCredits) * 100
  const netPct = 100 - debitsPct

  return (
    <div className="space-y-2">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full bg-muted-foreground/40"
          style={{ width: `${debitsPct}%` }}
          aria-label="Debits"
        />
        <div
          className="h-full bg-clean"
          style={{ width: `${netPct}%` }}
          aria-label="Net flow"
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Debits {formatZAR(totalDebits)}</span>
        <span>Net {formatZAR(totalCredits - totalDebits)}</span>
      </div>
    </div>
  )
}
