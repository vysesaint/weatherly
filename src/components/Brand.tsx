import { cn } from '../lib/cn'

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[#183D32] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_4px_12px_-4px_rgba(24,61,50,0.5)]',
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="h-[21px] w-[21px]" fill="none">
        <circle cx="16" cy="12.4" r="4.5" fill="#C7B994" />
        <path
          d="M8.2 20.6c2-2.6 5-4 8-4 2.9 0 5.6 1.2 7.6 3.4"
          stroke="#F5F1E7"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path d="M9.4 24.4h13.2" stroke="#78947A" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[18px] font-semibold tracking-[-0.025em] text-ink">
          Weatherly
        </span>
        {!compact && (
          <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.16em] text-muted sm:block">
            A calmer forecast
          </span>
        )}
      </span>
    </span>
  )
}
