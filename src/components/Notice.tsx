import { useEffect } from 'react'
import { AlertTriangle, Info, X } from 'lucide-react'

export interface NoticeData {
  id: number
  message: string
  tone?: 'info' | 'warning'
}

interface NoticeProps {
  notice: NoticeData | null
  onDismiss: () => void
}

export function Notice({ notice, onDismiss }: NoticeProps) {
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(onDismiss, notice.tone === 'warning' ? 8000 : 6000)
    return () => window.clearTimeout(timer)
  }, [notice, onDismiss])

  if (!notice) return null

  const Icon = notice.tone === 'warning' ? AlertTriangle : Info

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-pop-in fixed inset-x-4 bottom-5 z-50 mx-auto flex w-auto max-w-md items-start gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-ink shadow-pop sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2"
    >
      <span
        className={
          notice.tone === 'warning'
            ? 'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-khaki/25 text-[rgb(var(--sun-deep))]'
            : 'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage/15 text-sage'
        }
      >
        <Icon className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
      </span>
      <p className="flex-1 py-0.5 text-[13px] leading-relaxed">{notice.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="focus-ring -mr-1 -mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-sunken hover:text-ink"
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  )
}
