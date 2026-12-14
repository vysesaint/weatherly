import { useId } from 'react'
import { Sun, Sunrise, Sunset } from 'lucide-react'
import { daylightInfo } from '../lib/format'

interface SunriseSunsetCardProps {
  sunrise: string
  sunset: string
  /** Minutes since midnight in the location's local time. */
  nowMinutes: number
}

const CENTER_X = 140
const CENTER_Y = 118
const RADIUS = 92
const ARC_PATH = `M ${CENTER_X - RADIUS} ${CENTER_Y} A ${RADIUS} ${RADIUS} 0 0 1 ${CENTER_X + RADIUS} ${CENTER_Y}`

export function SunriseSunsetCard({ sunrise, sunset, nowMinutes }: SunriseSunsetCardProps) {
  const gradientId = `sun-arc-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const daylight = daylightInfo(sunrise, sunset, nowMinutes)
  const progress = Math.min(1, Math.max(0, daylight.progress))
  const isDaylight = daylight.state === 'daylight'

  const angle = Math.PI * (1 - progress)
  const markerX = CENTER_X + Math.cos(angle) * RADIUS
  const markerY = CENTER_Y - Math.sin(angle) * RADIUS

  return (
    <article
      className="enter card flex h-full flex-col p-5 sm:p-6 lg:p-7"
      style={{ animationDelay: '70ms' }}
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Sunlight</p>
          <h2 className="mt-1.5 font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">
            Sunrise &amp; sunset
          </h2>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-sunken px-2.5 py-1 text-[10.5px] font-semibold text-ink">
          <Sun className="h-3 w-3 text-[rgb(var(--sun-deep))]" strokeWidth={2} aria-hidden="true" />
          {daylight.duration}
          <span className="hidden lg:inline"> daylight</span>
        </span>
      </header>

      <div className="flex flex-1 items-center justify-center py-2">
        <svg
          viewBox="0 0 280 140"
          className="h-auto w-full max-w-[360px] overflow-visible"
          role="img"
          aria-label={`Sun path: sunrise at ${daylight.sunrise}, sunset at ${daylight.sunset}. ${daylight.caption}.`}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" style={{ stopColor: 'rgb(var(--sage))' }} />
              <stop offset="55%" style={{ stopColor: 'rgb(var(--khaki))' }} />
              <stop offset="100%" style={{ stopColor: 'rgb(var(--sun))' }} />
            </linearGradient>
          </defs>

          {/* Horizon */}
          <line
            x1="22"
            y1={CENTER_Y}
            x2="258"
            y2={CENTER_Y}
            stroke="rgb(var(--line))"
            strokeWidth="1.5"
            strokeDasharray="2 5"
            strokeLinecap="round"
          />

          {/* Soft fill under the arc */}
          <path
            d={`${ARC_PATH} Z`}
            fill="rgb(var(--sage))"
            opacity="0.07"
          />

          {/* Full arc track */}
          <path
            d={ARC_PATH}
            fill="none"
            stroke="rgb(var(--line))"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Elapsed daylight */}
          {progress > 0 && (
            <path
              d={ARC_PATH}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth="3"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${progress * 100} 100`}
            />
          )}

          {/* Horizon markers */}
          <circle cx={CENTER_X - RADIUS} cy={CENTER_Y} r="3.5" fill="rgb(var(--sage))" />
          <circle
            cx={CENTER_X + RADIUS}
            cy={CENTER_Y}
            r="3.5"
            fill="rgb(var(--khaki))"
          />

          {/* Sun marker */}
          <g transform={`translate(${markerX.toFixed(2)} ${markerY.toFixed(2)})`}>
            <circle
              r="16"
              fill="rgb(var(--sun))"
              opacity={isDaylight ? 0.22 : 0.08}
            />
            <circle
              r="6.5"
              fill={isDaylight ? 'rgb(var(--sun))' : 'rgb(var(--muted))'}
            />
            {isDaylight && <circle cx="-2" cy="-2" r="2" fill="#FFFFFF" opacity="0.45" />}
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2 rounded-2xl bg-sunken/80 px-2.5 py-2.5 lg:gap-3 lg:px-3.5 lg:py-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-sage lg:h-9 lg:w-9">
            <Sunrise className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="eyebrow">Sunrise</p>
            <p className="mt-1 whitespace-nowrap font-display text-[13.5px] font-semibold text-ink lg:text-[15px]">
              {daylight.sunrise}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-sunken/80 px-2.5 py-2.5 lg:gap-3 lg:px-3.5 lg:py-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-[rgb(var(--sun-deep))] lg:h-9 lg:w-9">
            <Sunset className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="eyebrow">Sunset</p>
            <p className="mt-1 whitespace-nowrap font-display text-[13.5px] font-semibold text-ink lg:text-[15px]">
              {daylight.sunset}
            </p>
          </div>
        </div>
      </div>

      <p className="mt-4 flex items-center justify-center gap-2 border-t border-line pt-3.5 text-center text-[12px] font-medium text-muted">
        <Sun className="h-3.5 w-3.5 shrink-0 text-sage" strokeWidth={1.9} aria-hidden="true" />
        {daylight.caption}
      </p>
    </article>
  )
}
