import React from 'react'
import { AlertTriangle } from 'lucide-react'

export function SectionError({ message, onRetry }) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-urgent/30 bg-urgent/5 p-4">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-urgent" aria-hidden="true" />
      <div className="flex-1">
        <p className="text-sm font-medium text-urgent">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 text-xs font-semibold text-urgent underline-offset-2 hover:underline"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  )
}
