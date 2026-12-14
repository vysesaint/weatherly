import type { DayPoint, TempUnit } from '../types/weather'
import { formatWeekday } from '../lib/format'
import { temperature, temperatureSpoken } from '../lib/units'
import { getWeatherInfo } from '../lib/weatherCodes'
import { cn } from '../lib/cn'
import { WeatherIllustration } from './WeatherIllustration'

interface WeeklyForecastProps {
  days: DayPoint[]
  unit: TempUnit
}

export function WeeklyForecast({ days, unit }: WeeklyForecastProps) {
  const weekMin = Math.min(...days.map((day) => day.min))
  const weekMax = Math.max(...days.map((day) => day.max))
  const span = Math.max(weekMax - weekMin, 1)

  return (
    <section
      className="enter card h-full p-5 sm:p-6"
      style={{ animationDelay: '210ms' }}
      aria-label="Seven day forecast"
    >
      <header className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Seven days</p>
          <h2 className="mt-1.5 font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">
            The week ahead
          </h2>
        </div>
        <p className="hidden text-right text-[11.5px] font-medium text-muted sm:block">
          Lows {temperature(weekMin, unit)}°{' '}
          <span className="mx-0.5 text-line" aria-hidden="true">
            ·
          </span>{' '}
          Highs {temperature(weekMax, unit)}°
        </p>
      </header>

      <ul className="mt-5 space-y-1">
        {days.map((day, index) => {
          const isToday = index === 0
          const info = getWeatherInfo(day.weatherCode)
          const left = ((day.min - weekMin) / span) * 100
          const width = Math.max(((day.max - day.min) / span) * 100, 10)
          const safeLeft = Math.min(left, 100 - width)
          const label = isToday ? 'Today' : formatWeekday(day.date)

          return (
            <li
              key={day.date}
              className={cn(
                'relative grid grid-cols-[3.25rem_minmax(0,1fr)_auto] grid-rows-[auto_auto] items-center gap-x-3 gap-y-1.5 rounded-2xl px-2.5 py-3 transition-colors duration-200 sm:grid-cols-[4rem_2.25rem_minmax(5.5rem,1fr)_minmax(5.5rem,9rem)_auto] sm:grid-rows-1 sm:gap-x-3.5 sm:gap-y-0 sm:px-3',
                isToday ? 'bg-sunken ring-1 ring-line/70' : 'hover:bg-sunken/50',
              )}
              title={`${label}: ${info.label}, low ${temperatureSpoken(day.min, unit)}, high ${temperatureSpoken(day.max, unit)}`}
            >
              {isToday && (
                <span
                  className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-sage"
                  aria-hidden="true"
                />
              )}

              <span
                className={cn(
                  'col-start-1 row-start-1 truncate text-[12.5px]',
                  isToday ? 'font-semibold text-ink' : 'font-medium text-body',
                )}
              >
                {label}
              </span>

              <WeatherIllustration
                code={day.weatherCode}
                isDay
                size="sm"
                className="col-start-1 row-start-2 h-7 w-7 justify-self-center sm:col-start-2 sm:row-start-1 sm:h-8 sm:w-8"
              />

              <span className="col-start-2 row-start-1 min-w-0 truncate text-[11.5px] text-muted sm:col-start-3 sm:row-start-1 sm:text-[12.5px]">
                {info.short}
              </span>

              <div
                className="relative col-start-2 row-start-2 h-4 self-center sm:col-start-4 sm:row-start-1 sm:h-6"
                role="img"
                aria-label={`Low ${temperatureSpoken(day.min, unit)}, high ${temperatureSpoken(day.max, unit)}`}
              >
                <span
                  className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-line/70"
                  aria-hidden="true"
                />
                <span
                  className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gradient-to-r from-sage to-khaki"
                  style={{ left: `${safeLeft}%`, width: `${width}%` }}
                  aria-hidden="true"
                />
              </div>

              <div className="col-start-3 row-span-2 row-start-1 flex items-center justify-end gap-2 self-center text-[13px] tabular-nums sm:col-start-5 sm:row-span-1">
                <span className="w-7 text-right text-muted" aria-hidden="true">
                  {temperature(day.min, unit)}°
                </span>
                <span className="w-7 text-right font-semibold text-ink" aria-hidden="true">
                  {temperature(day.max, unit)}°
                </span>
              </div>
            </li>
          )
        })}
      </ul>

      <p className="mt-4 flex items-center gap-2 border-t border-line pt-4 text-[11px] text-muted">
        <span className="inline-block h-1.5 w-6 rounded-full bg-gradient-to-r from-sage to-khaki" aria-hidden="true" />
        Bars show each day’s low-to-high range across the week.
      </p>
    </section>
  )
}
