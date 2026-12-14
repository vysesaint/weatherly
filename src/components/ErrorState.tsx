import { CloudOff, RefreshCw } from 'lucide-react'

interface ErrorStateProps {
  message: string
  placeName: string
  onRetry: () => void
}

export function ErrorState({ message, placeName, onRetry }: ErrorStateProps) {
  return (
    <section
      className="enter card flex flex-col items-center px-6 py-14 text-center sm:py-16"
      role="alert"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-sunken text-sage">
        <CloudOff className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <h2 className="mt-5 font-display text-[22px] font-semibold tracking-[-0.02em] text-ink">
        The sky is hiding
      </h2>
      <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-muted">
        {message} We couldn’t load the forecast for {placeName}.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="focus-ring mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-[13px] font-semibold text-on-accent transition-opacity duration-200 hover:opacity-90"
      >
        <RefreshCw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        Try again
      </button>
      <p className="mt-4 text-[11.5px] text-muted">You can also search for another city above.</p>
    </section>
  )
}
