import { LocateFixed, MapPin } from 'lucide-react'
import type { Place, TempUnit, WeatherSnapshot } from '../types/weather'
import { getWeatherInfo } from '../lib/weatherCodes'
import { temperature, temperatureSpoken, unitSymbol } from '../lib/units'
import { zonedParts } from '../lib/format'
import { WeatherIllustration } from './WeatherIllustration'

interface CurrentWeatherCardProps {
  place: Place
  data: WeatherSnapshot
  unit: TempUnit
  now: Date
}

export function CurrentWeatherCard({ place, data, unit, now }: CurrentWeatherCardProps) {
  const info = getWeatherInfo(data.current.weatherCode)
  const local = zonedParts(data.timezone, now)
  const { current, daily } = data
  const today = daily[0]

  return (
    <article className="enter card relative h-full overflow-hidden p-5 sm:p-7 lg:p-8">
      <div
        className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-sage/[0.09] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-16 h-56 w-56 rounded-full bg-khaki/[0.12] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sunken text-sage">
            <MapPin className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-display text-[17px] font-semibold leading-tight tracking-[-0.015em] text-ink">
              {place.name}
              {place.country && (
                <span className="font-sans text-[13px] font-normal text-muted">
                  , {place.country}
                </span>
              )}
            </h2>
            <p className="mt-1 flex flex-col text-[11.5px] font-medium leading-snug text-muted sm:mt-1 sm:block sm:leading-normal">
              <span>
                <span className="sm:hidden">
                  {local.weekdayShort} {local.shortDateLabel}
                </span>
                <span className="hidden sm:inline">
                  {local.weekday}, {local.dateLabel}
                </span>
              </span>
              <span className="whitespace-nowrap">
                <span className="mx-1.5 hidden text-line sm:inline" aria-hidden="true">
                  •
                </span>
                <time dateTime={current.time}>{local.clock}</time> local
              </span>
            </p>
          </div>
        </div>

        {place.source === 'geolocation' || place.source === 'approximate' ? (
          <span
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-sunken/70 px-2.5 py-1 text-[10px] font-semibold text-muted"
            title={
              place.source === 'approximate'
                ? 'Approximate location based on your network'
                : 'Based on your device location'
            }
          >
            <LocateFixed className="h-3 w-3 text-sage" strokeWidth={2} aria-hidden="true" />
            {place.source === 'approximate' ? 'Approximate' : 'Near you'}
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-sunken/70 px-2.5 py-1 text-[10px] font-semibold text-muted">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-sage" />
            </span>
            Live
          </span>
        )}
      </div>

      <div className="relative mt-6 flex items-center justify-between gap-3 sm:mt-8 sm:gap-6">
        <div className="min-w-0">
          <div
            className="flex items-start"
            role="img"
            aria-label={`Currently ${temperatureSpoken(current.temperature, unit)}, ${info.label.toLowerCase()}`}
          >
            <span
              key={unit}
              className="animate-fade-in font-display text-[68px] font-light leading-[0.8] tracking-[-0.06em] text-ink sm:text-[92px] lg:text-[100px]"
            >
              {temperature(current.temperature, unit)}
            </span>
            <span
              className="mt-1 font-display text-[22px] font-light leading-none text-khaki sm:mt-2 sm:text-[32px]"
              aria-hidden="true"
            >
              °
            </span>
          </div>
          <p className="mt-4 font-display text-[18px] font-semibold leading-tight text-ink sm:text-[21px]">
            {info.label}
          </p>
          <p className="mt-1.5 text-[12.5px] text-muted">
            <span className="whitespace-nowrap">
              Feels like{' '}
              <span className="font-medium text-body">
                {temperature(current.apparentTemperature, unit)}°
              </span>
            </span>
            <span className="hidden sm:inline">
              <span className="mx-1.5 text-line" aria-hidden="true">
                •
              </span>
              {current.isDay ? 'Daytime' : 'Night-time'}
            </span>
          </p>
        </div>

        <div className="relative flex shrink-0 items-center justify-center self-center">
          <div className="relative flex h-[118px] w-[118px] items-center justify-center rounded-full border border-line/80 bg-[rgb(var(--illo-bg))] shadow-[inset_0_1px_0_rgb(255_255_255/0.25)] sm:h-[170px] sm:w-[170px] lg:h-[184px] lg:w-[184px]">
            <span
              className="absolute inset-3 rounded-full border border-white/25 dark:border-white/[0.06]"
              aria-hidden="true"
            />
            <WeatherIllustration
              code={current.weatherCode}
              isDay={current.isDay}
              size="full"
              animated
              className="h-[76px] w-[76px] sm:h-[112px] sm:w-[112px] lg:h-[122px] lg:w-[122px]"
            />
          </div>
        </div>
      </div>

      <dl className="relative mt-7 grid grid-cols-3 divide-x divide-line border-t border-line pt-5 sm:mt-8">
        <div className="min-w-0 px-1 first:pl-0 sm:px-4">
          <dt className="eyebrow">Feels like</dt>
          <dd
            className="mt-1.5 font-display text-[16px] font-semibold text-ink"
            aria-label={temperatureSpoken(current.apparentTemperature, unit)}
          >
            {temperature(current.apparentTemperature, unit)}°
          </dd>
        </div>
        <div className="min-w-0 px-3 sm:px-4">
          <dt className="eyebrow">High</dt>
          <dd
            className="mt-1.5 font-display text-[16px] font-semibold text-ink"
            aria-label={temperatureSpoken(today.max, unit)}
          >
            {temperature(today.max, unit)}°
          </dd>
        </div>
        <div className="min-w-0 px-3 sm:px-4">
          <dt className="eyebrow">Low</dt>
          <dd
            className="mt-1.5 font-display text-[16px] font-semibold text-ink"
            aria-label={temperatureSpoken(today.min, unit)}
          >
            {temperature(today.min, unit)}°
          </dd>
        </div>
      </dl>

      <span className="sr-only">All temperatures are shown in {unitSymbol(unit)}.</span>
    </article>
  )
}
