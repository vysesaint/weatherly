import type { LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'

interface WeatherMetricCardProps {
  icon: LucideIcon
  label: string
  value: string
  unit?: string
  caption: string
  /** 0–100. Renders a slim meter beneath the value. */
  progress?: number
  tone?: 'sage' | 'sun'
}

export function WeatherMetricCard({
  icon: Icon,
  label,
  value,
  unit,
  caption,
  progress,
  tone = 'sage',
}: WeatherMetricCardProps) {
  const fill =
    progress === undefined || progress <= 0 ? 0 : Math.min(100, Math.max(4, progress))

  return (
    <div
      role="group"
      aria-label={`${label}: ${value}${unit ? ` ${unit}` : ''}. ${caption}`}
      className="flex h-full flex-col rounded-2xl border border-line/70 bg-sunken/60 p-3.5 transition-colors duration-200 hover:bg-sunken sm:p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
          {label}
        </span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line/60 bg-surface text-sage">
          <Icon className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>

      <p className="mt-2.5 flex items-baseline gap-1">
        <span className="font-display text-[22px] font-semibold leading-none tracking-[-0.02em] text-ink">
          {value}
        </span>
        {unit && <span className="text-[11px] font-medium text-muted">{unit}</span>}
      </p>

      {progress !== undefined && (
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-line/80" aria-hidden="true">
          <span
            className={cn(
              'block h-full rounded-full transition-[width] duration-700 ease-out',
              tone === 'sun'
                ? 'bg-gradient-to-r from-khaki to-[rgb(var(--sun-deep))]'
                : 'bg-sage/85',
            )}
            style={{ width: `${fill}%` }}
          />
        </div>
      )}

      <p className="mt-2 text-[11px] leading-snug text-muted">{caption}</p>
    </div>
  )
}
