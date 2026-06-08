import React from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  ReferenceLine,
  LabelList,
} from 'recharts'
import { SectionError } from './SectionError'

const TONE_COLOR = {
  urgent: 'hsl(var(--signal-urgent))',
  review: 'hsl(var(--signal-review))',
  clean: 'hsl(var(--signal-clean))',
}

const ROW_HEIGHT = 64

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
        <BreakdownChart scoreItems={scoreItems} />
      )}
    </section>
  )
}

function BreakdownChart({ scoreItems }) {
  const data = scoreItems.map((item) => {
    const score = Math.round(item.score)
    return {
      category: item.category,
      score,
      tone: scoreTone(score),
      toneLabel: toneLabel(score),
    }
  })

  return (
    <div style={{ width: '100%', height: data.length * ROW_HEIGHT }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 4, right: 64, bottom: 4, left: 0 }}
          barCategoryGap={28}
        >
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis
            type="category"
            dataKey="category"
            width={180}
            tickLine={false}
            axisLine={false}
            interval={0}
            tick={<CategoryTick data={data} />}
          />
          <ReferenceLine
            x={50}
            stroke="hsl(var(--border))"
            strokeDasharray="2 3"
          />
          <Bar
            dataKey="score"
            barSize={6}
            background={{ fill: 'hsl(var(--muted))' }}
            isAnimationActive
            animationDuration={500}
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={TONE_COLOR[entry.tone]} />
            ))}
            <LabelList dataKey="score" content={<ScoreLabel data={data} />} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function CategoryTick({ x, y, payload, data }) {
  const item = data.find((d) => d.category === payload.value)
  if (!item) return null
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={-12}
        y={-4}
        textAnchor="end"
        fill="hsl(var(--primary))"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 15,
          fontWeight: 500,
          letterSpacing: '-0.005em',
        }}
      >
        {item.category}
      </text>
      <text
        x={-12}
        y={12}
        textAnchor="end"
        fill="hsl(var(--muted-foreground))"
        style={{
          fontSize: 10,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          fontWeight: 600,
        }}
      >
        {item.toneLabel}
      </text>
    </g>
  )
}

function ScoreLabel({ x, y, width, height, index, data }) {
  const item = data[index]
  const fill = item ? TONE_COLOR[item.tone] : 'hsl(var(--muted-foreground))'
  return (
    <text
      x={x + width + 12}
      y={y + height / 2}
      dominantBaseline="central"
      textAnchor="start"
      fill={fill}
      style={{
        fontFamily: 'var(--font-display)',
        fontSize: 24,
        fontWeight: 500,
        fontVariantNumeric: 'tabular-nums lining-nums',
      }}
    >
      {item?.score}
    </text>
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
