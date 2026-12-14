import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock, Droplet, MoveHorizontal } from 'lucide-react'
import type { HourPoint, TempUnit } from '../types/weather'
import { formatLocalHour, formatWeekday } from '../lib/format'
import { temperature, temperatureSpoken } from '../lib/units'
import { cn } from '../lib/cn'
import { WeatherIllustration } from './WeatherIllustration'

interface HourlyForecastProps {
  hours: HourPoint[]
  unit: TempUnit
}

export function HourlyForecast({ hours, unit }: HourlyForecastProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: false, end: true })

  const updateEdges = useCallback(() => {
    const element = scrollerRef.current
    if (!element) return
    setEdges({
      start: element.scrollLeft > 4,
      end: element.scrollLeft + element.clientWidth < element.scrollWidth - 4,
    })
  }, [])

  useEffect(() => {
    updateEdges()
    const element = scrollerRef.current
    if (!element) return
    element.addEventListener('scroll', updateEdges, { passive: true })
    window.addEventListener('resize', updateEdges)
    return () => {
      element.removeEventListener('scroll', updateEdges)
      window.removeEventListener('resize', updateEdges)
    }
  }, [updateEdges, hours.length])

  const scroll = (direction: 1 | -1) => {
    const element = scrollerRef.current
    if (!element) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    element.scrollBy({
      left: direction * Math.max(280, element.clientWidth * 0.7),
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  return (
    <section
      className="enter card p-5 sm:p-6"
      style={{ animationDelay: '140ms' }}
      aria-label="Hourly forecast for the next 24 hours"
    >
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Next 24 hours</p>
          <h2 className="mt-1.5 font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">
            Hourly forecast
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-line bg-sunken px-2.5 py-1 text-[10.5px] font-semibold text-muted sm:inline-flex">
            <Clock className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
            Local time
          </span>
          <div className="hidden items-center gap-1 sm:flex">
            <button
              type="button"
              onClick={() => scroll(-1)}
              disabled={!edges.start}
              className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-sunken disabled:cursor-default disabled:opacity-35"
              aria-label="Scroll to earlier hours"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              disabled={!edges.end}
              className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-sunken disabled:cursor-default disabled:opacity-35"
              aria-label="Scroll to later hours"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div className="relative mt-5">
        {edges.start && (
          <span
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-surface to-transparent"
            aria-hidden="true"
          />
        )}
        {edges.end && (
          <span
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-surface to-transparent"
            aria-hidden="true"
          />
        )}

        <div
          ref={scrollerRef}
          role="list"
          className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-1 overflow-x-auto px-1 pb-1"
        >
          {hours.map((hour, index) => {
            const isNow = index === 0
            const date = hour.time.slice(0, 10)
            const isNewDay = index > 0 && date !== hours[index - 1].time.slice(0, 10)
            const dayLabel = formatWeekday(date)
            const hourLabel = formatLocalHour(hour.time)

            return (
              <div
                key={hour.time}
                role="listitem"
                title={`${dayLabel} ${hourLabel} · ${temperatureSpoken(hour.temperature, unit)}`}
                aria-label={`${isNow ? 'Now' : `${dayLabel} ${hourLabel}`}, ${temperatureSpoken(hour.temperature, unit)}${hour.precipitationProbability >= 5 ? `, ${hour.precipitationProbability}% chance of precipitation` : ''}`}
                className={cn(
                  'flex min-w-[68px] snap-start flex-col items-center rounded-2xl px-2 py-3.5 transition-colors duration-200 sm:min-w-[74px]',
                  isNow
                    ? 'bg-forest text-[#F5F1E7] shadow-[0_10px_24px_-14px_rgba(24,61,50,0.8)]'
                    : 'hover:bg-sunken/80',
                )}
              >
                <span
                  className={cn(
                    'text-[10.5px] font-semibold tracking-[0.02em]',
                    isNow ? 'text-[#F5F1E7]' : 'text-muted',
                  )}
                >
                  {isNow ? 'Now' : hourLabel}
                </span>
                <span
                  className={cn(
                    'mt-0.5 h-2.5 text-[9px] font-medium uppercase tracking-[0.08em]',
                    isNow ? 'text-[#F5F1E7]/55' : 'text-muted/70',
                  )}
                  aria-hidden="true"
                >
                  {isNewDay ? dayLabel : '\u00A0'}
                </span>

                <WeatherIllustration
                  code={hour.weatherCode}
                  isDay={hour.isDay}
                  size="sm"
                  className="my-2.5 h-9 w-9"
                />

                <span
                  className={cn(
                    'font-display text-[15px] font-semibold tabular-nums',
                    isNow ? 'text-[#F5F1E7]' : 'text-ink',
                  )}
                >
                  {temperature(hour.temperature, unit)}°
                </span>

                <span
                  className={cn(
                    'mt-1.5 inline-flex items-center gap-0.5 text-[10px] font-medium tabular-nums',
                    isNow ? 'text-[#F5F1E7]/65' : 'text-muted',
                  )}
                >
                  <Droplet className="h-2.5 w-2.5" strokeWidth={2} aria-hidden="true" />
                  {hour.precipitationProbability}%
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-muted sm:hidden">
        <MoveHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
        Swipe through the next 24 hours
      </p>
    </section>
  )
}
