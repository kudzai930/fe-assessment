import React from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { formatZAR } from '@/lib/format'
import { computeMargin } from '@/lib/finance'
import { SectionError } from './SectionError'
import { cn } from '@/lib/utils'

export function FinancialSnapshot({ bankStatement, bankStatementError, onRetry }) {
  return (
    <section className="detail-section p-8" data-delay="3">
      <div className="mb-5 flex items-baseline justify-between">
        <p className="eyebrow">Financial snapshot</p>
        <MonthsAnalysed bankStatement={bankStatement} />
      </div>

      {bankStatementError ? (
        <SectionError message="Couldn't load bank statement." onRetry={onRetry} />
      ) : bankStatement == null || bankStatement.totalCredits == null ? (
        <p className="font-display text-base italic text-muted-foreground">
          Bank statement analysis not yet available.
        </p>
      ) : (
        <SnapshotBody bankStatement={bankStatement} />
      )}
    </section>
  )
}

function MonthsAnalysed({ bankStatement }) {
  if (bankStatement == null || bankStatement.monthsAnalysed == null) return null
  return (
    <span className="font-display text-[11px] italic text-muted-foreground">
      {bankStatement.monthsAnalysed} month{bankStatement.monthsAnalysed === 1 ? '' : 's'} analysed
    </span>
  )
}

function SnapshotBody({ bankStatement }) {
  const { totalCredits, totalDebits } = bankStatement
  const margin = computeMargin(totalCredits, totalDebits)
  const isNegative = margin?.isNegative ?? false

  return (
    <div className="space-y-7">
      <dl className="grid grid-cols-3 divide-x divide-border">
        <Stat label="Credits in" value={formatZAR(totalCredits)} />
        <Stat label="Debits out" value={formatZAR(totalDebits)} />
        <Stat
          label="Net cash flow"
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
    </div>
  )
}

function Stat({ label, value, tone, extra }) {
  const toneClass = tone === 'urgent' ? 'text-urgent' : 'text-primary'
  return (
    <div className="px-5 first:pl-0 last:pr-0">
      <dt className="eyebrow no-dot">{label}</dt>
      <dd className={cn('mt-2 font-display text-3xl font-medium tabular-nums leading-none tracking-tight', toneClass)}>
        {value}
      </dd>
      {extra && <div className="mt-2">{extra}</div>}
    </div>
  )
}

function MarginPct({ margin }) {
  const Icon = margin.isNegative ? ArrowDown : ArrowUp
  const pctText = `${(margin.pct * 100).toFixed(1)}%`
  return (
    <span
      className={cn(
        'inline-flex items-baseline gap-1 text-[12px] uppercase tracking-[0.14em]',
        margin.isNegative ? 'text-urgent' : 'text-clean',
      )}
    >
      <Icon className="h-3 w-3 translate-y-px" aria-hidden="true" />
      <span className="font-display tabular-nums normal-case tracking-normal">{pctText}</span>
      margin
    </span>
  )
}

function StackedFlowBar({ totalCredits, totalDebits, isNegative }) {
  // Negative cash flow: render fully red. The PRD Further Notes lock this
  // — a debits/net split is misleading when debits ≥ credits.
  if (isNegative) {
    return (
      <div className="space-y-2">
        <div className="h-1.5 w-full bg-urgent" />
        <p className="font-display text-[13px] italic text-urgent">
          Debits exceed credits — operating at a loss this period.
        </p>
      </div>
    )
  }

  const debitsPct = totalCredits === 0 ? 0 : (totalDebits / totalCredits) * 100
  const netPct = 100 - debitsPct

  return (
    <div className="space-y-2">
      <div className="flex h-1.5 w-full overflow-hidden">
        <div
          className="h-full bg-muted-foreground/35"
          style={{ width: `${debitsPct}%` }}
          aria-label="Debits"
        />
        <div
          className="h-full bg-clean"
          style={{ width: `${netPct}%` }}
          aria-label="Net flow"
        />
      </div>
      <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        <span className="flex items-baseline gap-1.5">
          <span className="inline-block h-1.5 w-1.5 bg-muted-foreground/35" aria-hidden="true" />
          Debits {formatZAR(totalDebits)}
        </span>
        <span className="flex items-baseline gap-1.5">
          <span className="inline-block h-1.5 w-1.5 bg-clean" aria-hidden="true" />
          Net {formatZAR(totalCredits - totalDebits)}
        </span>
      </div>
    </div>
  )
}
