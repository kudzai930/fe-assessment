import React from 'react'
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  LabelList,
} from 'recharts'
import { SectionError } from './SectionError'

export function ScoreBreakdown({ scoreItems, scoreItemsError, onRetry }) {
  return (
    <section className="border-b border-border p-6">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Score breakdown
      </h3>

      {scoreItemsError ? (
        <SectionError message="Couldn't load category breakdown." onRetry={onRetry} />
      ) : !Array.isArray(scoreItems) || scoreItems.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Category breakdown not yet available
        </p>
      ) : (
        <BreakdownChart scoreItems={scoreItems} />
      )}
    </section>
  )
}

function BreakdownChart({ scoreItems }) {
  // Recharts works with stable data; keep original order.
  const data = scoreItems.map((item) => ({
    category: item.category,
    score: item.score,
  }))

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 36, bottom: 4, left: 0 }}
          barCategoryGap={10}
        >
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis
            type="category"
            dataKey="category"
            width={140}
            tick={{ fontSize: 12, fill: 'hsl(var(--foreground))' }}
            tickLine={false}
            axisLine={false}
          />
          <Bar dataKey="score" radius={[0, 4, 4, 0]} isAnimationActive={false}>
            {data.map((entry, i) => (
              <Cell key={i} fill={`hsl(var(${scoreBarVar(entry.score)}))`} />
            ))}
            <LabelList
              dataKey="score"
              position="right"
              formatter={(v) => Math.round(v)}
              fill="hsl(var(--foreground))"
              style={{ fontSize: 12, fontWeight: 600 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function scoreBarVar(score) {
  if (score < 40) return '--signal-urgent'
  if (score > 65) return '--signal-clean'
  return '--signal-review'
}
