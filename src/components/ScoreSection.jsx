import React from 'react'
import { AlertTriangle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { SectionError } from './SectionError'
import { cn } from '@/lib/utils'

const SCORE_MIN = 300
const SCORE_MAX = 850

export function ScoreSection({ creditReport, creditReportError, onRetry }) {
  return (
    <section className="border-b border-border p-6">
      <SectionTitle>Credit score</SectionTitle>

      {creditReportError ? (
        <SectionError message="Couldn't load credit report." onRetry={onRetry} />
      ) : creditReport == null || creditReport.score == null ? (
        <p className="text-sm text-muted-foreground">
          Score not yet available — assessment in progress
        </p>
      ) : (
        <ScoreBody creditReport={creditReport} />
      )}
    </section>
  )
}

function ScoreBody({ creditReport }) {
  const { score, riskBand, isThinFile } = creditReport

  return (
    <div className="space-y-4">
      <div className="flex items-baseline gap-4">
        <div className={cn('text-5xl font-bold tabular-nums', riskBandTextClass(riskBand))}>
          {score}
        </div>
        <RiskBandPill riskBand={riskBand} />
      </div>

      <ScaleBar score={score} riskBand={riskBand} />

      {isThinFile && (
        <Alert className="border-review/40 bg-review/10 text-review">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-foreground">
            <span className="font-semibold text-review">Limited credit history</span>
            {' — '}score may be unreliable.
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

function ScaleBar({ score, riskBand }) {
  const pct = ((score - SCORE_MIN) / (SCORE_MAX - SCORE_MIN)) * 100
  const clamped = Math.min(100, Math.max(0, pct))

  return (
    <div>
      <div className="relative h-2 w-full overflow-visible rounded-full bg-muted">
        <div
          className={cn('absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card', riskBandBgClass(riskBand))}
          style={{ left: `${clamped}%` }}
          aria-hidden="true"
        />
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{SCORE_MIN}</span>
        <span>{SCORE_MAX}</span>
      </div>
    </div>
  )
}

function RiskBandPill({ riskBand }) {
  if (riskBand == null) {
    return <Badge variant="outline" className="text-muted-foreground">Unknown risk</Badge>
  }
  return (
    <Badge
      variant="outline"
      className={cn('font-medium', riskBandPillClass(riskBand))}
    >
      {riskBand} risk
    </Badge>
  )
}

function SectionTitle({ children }) {
  return (
    <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
      {children}
    </h3>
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

function riskBandBgClass(riskBand) {
  switch (riskBand) {
    case 'Low': return 'bg-clean'
    case 'Medium': return 'bg-review'
    case 'High': return 'bg-urgent'
    default: return 'bg-muted-foreground'
  }
}

function riskBandPillClass(riskBand) {
  switch (riskBand) {
    case 'Low': return 'border-clean/40 bg-clean/10 text-clean'
    case 'Medium': return 'border-review/40 bg-review/10 text-review'
    case 'High': return 'border-urgent/40 bg-urgent/10 text-urgent'
    default: return ''
  }
}
