import React, { useState } from 'react'
import { FileText } from 'lucide-react'
import { BusinessList } from '@/components/BusinessList'

export default function App() {
  const [selectedBusinessId, setSelectedBusinessId] = useState(null)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="px-8 py-5">
          <h1 className="text-xl font-bold tracking-tight text-primary">
            Lula · Credit Operations
          </h1>
          <p className="text-sm text-muted-foreground">
            Business credit assessments
          </p>
        </div>
      </header>

      <main className="grid grid-cols-[minmax(420px,_1fr)_2fr] gap-6 p-6">
        <section
          aria-label="Businesses"
          className="rounded-lg border border-border bg-card shadow-sm"
        >
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Businesses
            </h2>
          </div>
          <BusinessList
            selectedBusinessId={selectedBusinessId}
            onSelect={setSelectedBusinessId}
          />
        </section>

        <section
          aria-label="Assessment detail"
          className="rounded-lg border border-border bg-card shadow-sm"
        >
          {selectedBusinessId == null ? (
            <EmptyDetail />
          ) : (
            <div className="p-6 text-sm text-muted-foreground">
              {/* Issues #7–#10 will render header / score / breakdown / financial here. */}
              Detail for business {selectedBusinessId} loads here.
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

function EmptyDetail() {
  return (
    <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-3 p-12 text-center">
      <FileText
        className="h-12 w-12 text-muted-foreground/40"
        aria-hidden="true"
      />
      <p className="text-sm text-muted-foreground">
        Select a business to view its credit assessment
      </p>
    </div>
  )
}
