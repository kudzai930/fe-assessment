import React from 'react'
import { AlertTriangle } from 'lucide-react'
import { SectionError } from './SectionError'
import { cn } from '@/lib/utils'

const SCORE_MIN = 300
const SCORE_MAX = 850

export function ScoreSection({ creditReport, creditReportError, onRetry }) {
  return (
    <section className="detail-section border-b border-border p-8" data-delay="1">
      <div className="mb-5 flex items-baseline justify-between">
        <p className="eyebrow">Credit score</p>
        <span className="font-display text-[11px] italic text-muted-foreground">
          Bureau scale · 300 — 850
        </span>
      </div>

      {creditReportError ? (
        <SectionError message="Couldn't load credit report." onRetry={onRetry} />
      ) : creditReport == null || creditReport.score == null ? (
        <p className="font-display text-base italic text-muted-foreground">
          Score not yet available — assessment in progress.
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
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-6">
        <div className="flex items-baseline gap-5">
          <div
            className={cn(
              'font-display font-medium leading-none tracking-tight tabular-nums',
              riskBandTextClass(riskBand),
            )}
            style={{ fontSize: '88px', fontVariationSettings: "'SOFT' 30, 'opsz' 144" }}
          >
            {score}
          </div>
          <div className="flex flex-col gap-1 pb-2">
            <span className="eyebrow no-dot">Risk band</span>
            <span
              className={cn(
                'font-display text-2xl font-medium leading-tight tracking-tight',
                riskBandTextClass(riskBand),
              )}
            >
              {riskBand ?? 'Unknown'}
            </span>
          </div>
        </div>

        <RangeReadout score={score} />
      </div>

      <ScaleBar score={score} riskBand={riskBand} />

      {isThinFile && (
        <div className="flex items-start gap-3 border-l-2 border-review bg-review/[0.06] px-4 py-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-review" aria-hidden="true" />
          <div className="text-sm leading-snug">
            <p className="font-display text-base font-semibold italic text-review">
              Limited credit history
            </p>
            <p className="text-muted-foreground">
              Score may be unreliable; rely on bank-statement evidence and category breakdown below.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function RangeReadout({ score }) {
  const pct = ((score - SCORE_MIN) / (SCORE_MAX - SCORE_MIN)) * 100
  return (
    <div className="text-right">
      <p className="eyebrow no-dot">Percentile in range</p>
      <p className="font-display text-2xl font-light tabular-nums text-foreground/80">
        {Math.round(pct)}<span className="text-base text-muted-foreground">%</span>
      </p>
    </div>
  )
}

function ScaleBar({ score, riskBand }) {
  const pct = ((score - SCORE_MIN) / (SCORE_MAX - SCORE_MIN)) * 100
  const clamped = Math.min(100, Math.max(0, pct))

  return (
    <div>
      <div className="relative h-[3px] w-full bg-muted">
        {/* Quartile ticks for an instrumented, analyst-grade feel */}
        {[25, 50, 75].map((t) => (
          <div
            key={t}
            className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-border"
            style={{ left: `${t}%` }}
            aria-hidden="true"
          />
        ))}
        <div
          className={cn(
            'absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] transition-all duration-500',
            riskBandBgClass(riskBand),
          )}
          style={{ left: `${clamped}%` }}
          aria-hidden="true"
        />
      </div>
      <div className="mt-2 flex justify-between font-display text-[11px] tabular-nums text-muted-foreground">
        <span>{SCORE_MIN}</span>
        <span className="text-muted-foreground/60">{Math.round((SCORE_MIN + SCORE_MAX) / 2)}</span>
        <span>{SCORE_MAX}</span>
      </div>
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

function riskBandBgClass(riskBand) {
  switch (riskBand) {
    case 'Low': return 'bg-clean'
    case 'Medium': return 'bg-review'
    case 'High': return 'bg-urgent'
    default: return 'bg-muted-foreground'
  }
}
