import React from 'react'
import { Skeleton } from '@/components/ui/skeleton'

export function DetailSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="border-b border-border p-6">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="mt-2 h-4 w-80" />
      </div>

      <SectionSkeleton title="Credit score">
        <Skeleton className="h-12 w-32" />
        <Skeleton className="h-2 w-full" />
      </SectionSkeleton>

      <SectionSkeleton title="Score breakdown">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-6 w-full" />
        ))}
      </SectionSkeleton>

      <SectionSkeleton title="Financial snapshot">
        <div className="grid grid-cols-3 gap-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="h-3 w-full" />
      </SectionSkeleton>
    </div>
  )
}

function SectionSkeleton({ title, children }) {
  return (
    <section className="border-b border-border p-6 last:border-b-0">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </section>
  )
}
