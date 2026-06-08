import React, { useState } from 'react'
import { FileText } from 'lucide-react'
import { BusinessList } from '@/components/BusinessList'
import { BusinessDetail } from '@/components/BusinessDetail'

export default function App() {
  const [selectedBusinessId, setSelectedBusinessId] = useState(null)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="lux-header relative text-primary-foreground">
        <div className="relative z-10 mx-auto flex max-w-[1320px] items-end justify-between px-8 py-7">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.32em] text-gold/90">
              <span aria-hidden="true" className="inline-block h-[6px] w-[6px] rounded-full bg-gold" />
              Lula <span className="lux-rule" aria-hidden="true" /> Credit Operations
            </p>
            <h1 className="mt-3 font-display text-[34px] font-light leading-none tracking-tight text-primary-foreground">
              <span className="italic text-gold/95" style={{ fontVariationSettings: "'SOFT' 50" }}>The</span>{' '}
              Credit Desk
            </h1>
            <p className="mt-3 max-w-md font-display text-[13px] italic leading-snug text-primary-foreground/55">
              Curated assessments, scored for the analyst's eye.
            </p>
          </div>
          <div className="hidden flex-col items-end gap-1.5 text-right text-xs text-primary-foreground/70 md:flex">
            <span className="font-display text-[15px] tracking-tight text-primary-foreground/90">
              {new Intl.DateTimeFormat('en-ZA', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }).format(new Date())}
            </span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-gold/80">
              Analyst dashboard <span className="lux-rule" aria-hidden="true" /> Internal
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1320px] grid-cols-[minmax(440px,_5fr)_7fr] gap-10 px-8 py-12">
        <section aria-label="Businesses" className="self-start">
          <PanelHeading
            eyebrow="Section 01"
            title="Active assessments"
            subtitle="Sorted by attention severity"
          />
          <div className="lux-card overflow-hidden">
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
          <div className="lux-card overflow-hidden">
            {selectedBusinessId == null ? (
              <EmptyDetail />
            ) : (
              <BusinessDetail businessId={selectedBusinessId} />
            )}
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-[1320px] px-8 pb-10">
        <div className="flex items-center justify-between border-t border-border/60 pt-4 text-[10px] uppercase tracking-[0.22em] text-muted-foreground/80">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="inline-block h-[5px] w-[5px] rounded-full bg-gold" />
            Lula Credit Operations
          </span>
          <span className="font-display italic normal-case tracking-normal">
            For analyst use only · v1
          </span>
        </div>
      </footer>
    </div>
  )
}

function PanelHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-1.5 font-display text-[26px] font-medium leading-tight tracking-tight text-primary">
          {title}
        </h2>
      </div>
      <p className="hidden text-[12px] italic text-muted-foreground sm:block">{subtitle}</p>
    </div>
  )
}

function EmptyDetail() {
  return (
    <div className="flex h-full min-h-[480px] flex-col items-center justify-center gap-5 p-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/30 bg-gold/[0.06]">
        <FileText className="h-6 w-6 text-gold" strokeWidth={1.2} aria-hidden="true" />
      </div>
      <p className="max-w-xs font-display text-[17px] italic leading-snug text-muted-foreground">
        Select a business from the index to open its assessment.
      </p>
      <span className="lux-rule" aria-hidden="true" />
    </div>
  )
}
