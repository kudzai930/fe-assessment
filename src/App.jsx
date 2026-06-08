import React, { useState } from 'react'
import { FileText } from 'lucide-react'
import { BusinessList } from '@/components/BusinessList'
import { BusinessDetail } from '@/components/BusinessDetail'

export default function App() {
  const [selectedBusinessId, setSelectedBusinessId] = useState(null)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="relative bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-[1320px] items-end justify-between px-8 py-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-primary-foreground/60">
              Lula · Credit Operations
            </p>
            <h1 className="mt-2 font-display text-3xl font-light tracking-tight">
              <span className="italic" style={{ fontVariationSettings: "'SOFT' 50" }}>The</span>{' '}
              Credit Desk
            </h1>
          </div>
          <div className="hidden flex-col items-end gap-1 text-right text-xs text-primary-foreground/65 md:flex">
            <span className="font-display text-base tracking-tight">
              {new Intl.DateTimeFormat('en-ZA', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }).format(new Date())}
            </span>
            <span className="uppercase tracking-[0.16em]">Analyst dashboard · Internal</span>
          </div>
        </div>
        {/* Editorial gold hairline anchors the header to the page below. */}
        <div className="h-px w-full bg-gold/70" />
      </header>

      <main className="mx-auto grid max-w-[1320px] grid-cols-[minmax(440px,_5fr)_7fr] gap-8 px-8 py-8">
        <section aria-label="Businesses" className="self-start">
          <PanelHeading
            eyebrow="Section 01"
            title="Active assessments"
            subtitle="Sorted by attention severity"
          />
          <div className="border-y border-border bg-card">
            <BusinessList
              selectedBusinessId={selectedBusinessId}
              onSelect={setSelectedBusinessId}
            />
          </div>
        </section>

        <section aria-label="Assessment detail" className="self-start">
          <PanelHeading
            eyebrow="Section 02"
            title={selectedBusinessId == null ? 'No assessment selected' : 'Assessment'}
            subtitle={
              selectedBusinessId == null
                ? 'Open a row from the index'
                : 'Score · Categories · Cash flow'
            }
          />
          <div className="border-y border-border bg-card">
            {selectedBusinessId == null ? (
              <EmptyDetail />
            ) : (
              <BusinessDetail businessId={selectedBusinessId} />
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

function PanelHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="font-display text-2xl font-medium leading-tight tracking-tight text-primary">
          {title}
        </h2>
      </div>
      <p className="hidden text-xs italic text-muted-foreground sm:block">{subtitle}</p>
    </div>
  )
}

function EmptyDetail() {
  return (
    <div className="flex h-full min-h-[480px] flex-col items-center justify-center gap-4 p-16 text-center">
      <FileText className="h-10 w-10 text-primary/20" strokeWidth={1.2} aria-hidden="true" />
      <p className="max-w-xs font-display text-lg italic leading-snug text-muted-foreground">
        Select a business from the index to open its assessment.
      </p>
    </div>
  )
}
