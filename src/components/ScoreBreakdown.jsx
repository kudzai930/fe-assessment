import React from 'react'
import { SectionError } from './SectionError'
import { cn } from '@/lib/utils'

export function ScoreBreakdown({ scoreItems, scoreItemsError, onRetry }) {
  return (
    <section className="detail-section border-b border-border p-8" data-delay="2">
      <div className="mb-5 flex items-baseline justify-between">
        <p className="eyebrow">Score breakdown</p>
        <span className="font-display text-[11px] italic text-muted-foreground">
          Per category · 0 — 100
        </span>
      </div>

      {scoreItemsError ? (
        <SectionError message="Couldn't load category breakdown." onRetry={onRetry} />
      ) : !Array.isArray(scoreItems) || scoreItems.length === 0 ? (
        <p className="font-display text-base italic text-muted-foreground">
          Category breakdown not yet available.
        </p>
      ) : (
        <BreakdownRows scoreItems={scoreItems} />
      )}
    </section>
  )
}

function BreakdownRows({ scoreItems }) {
  return (
    <div className="divide-y divide-border/70">
      {scoreItems.map((item) => (
        <CategoryRow key={item.category} item={item} />
      ))}
    </div>
  )
}

function CategoryRow({ item }) {
  const score = Math.round(item.score)
  const tone = scoreTone(score)
  return (
    <div className="grid grid-cols-[1fr_minmax(160px,3fr)_60px] items-center gap-6 py-3">
      <div className="flex flex-col">
        <span className="font-display text-[15px] font-medium leading-tight text-primary">
          {item.category}
        </span>
        <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          {toneLabel(score)}
        </span>
      </div>

      <div className="relative h-[6px] w-full bg-muted">
        {/* threshold tick at 50 — the analyst's "below threshold" line */}
        <div
          className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-border"
          style={{ left: '50%' }}
          aria-hidden="true"
        />
        <div
          className={cn('h-full transition-[width] duration-500', toneBgClass(tone))}
          style={{ width: `${Math.max(2, Math.min(100, score))}%` }}
        />
      </div>

      <span
        className={cn(
          'text-right font-display text-2xl font-medium tabular-nums leading-none',
          toneTextClass(tone),
        )}
      >
        {score}
      </span>
    </div>
  )
}

function scoreTone(score) {
  if (score < 40) return 'urgent'
  if (score > 65) return 'clean'
  return 'review'
}

function toneLabel(score) {
  if (score < 40) return 'Below threshold'
  if (score < 50) return 'Weak'
  if (score < 65) return 'Adequate'
  if (score < 80) return 'Strong'
  return 'Excellent'
}

function toneBgClass(tone) {
  switch (tone) {
    case 'urgent': return 'bg-urgent'
    case 'clean': return 'bg-clean'
    default: return 'bg-review'
  }
}

function toneTextClass(tone) {
  switch (tone) {
    case 'urgent': return 'text-urgent'
    case 'clean': return 'text-clean'
    default: return 'text-review'
  }
}
