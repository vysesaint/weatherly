import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import type { Place } from './types/weather'
import { DEFAULT_PLACE } from './lib/defaults'
import { reverseGeocode, locateByNetwork } from './lib/api'
import {
  addRecentPlace,
  loadLocation,
  loadRecentPlaces,
  saveLocation,
  saveRecentPlaces,
} from './lib/storage'
import { greeting, relativeUpdated, zonedParts } from './lib/format'
import { getHeadline } from './lib/weatherCodes'
import { useWeather } from './hooks/useWeather'
import { useTheme } from './hooks/useTheme'
import { useUnits } from './hooks/useUnits'
import { useNow } from './hooks/useNow'
import { Navbar } from './components/Navbar'
import { CurrentWeatherCard } from './components/CurrentWeatherCard'
import { SunriseSunsetCard } from './components/SunriseSunsetCard'
import { HourlyForecast } from './components/HourlyForecast'
import { WeeklyForecast } from './components/WeeklyForecast'
import { WeatherDetails } from './components/WeatherDetails'
import { LoadingSkeleton } from './components/LoadingSkeleton'
import { ErrorState } from './components/ErrorState'
import { Footer } from './components/Footer'
import { Notice, type NoticeData } from './components/Notice'
import { cn } from './lib/cn'

function fallbackPlace(latitude: number, longitude: number): Place {
  return {
    id: `geo:${latitude.toFixed(4)},${longitude.toFixed(4)}`,
    name: 'Your area',
    country: '',
    latitude,
    longitude,
    source: 'geolocation',
  }
}

type LocateFailure = 'denied' | 'timeout' | 'unsupported' | 'unavailable'

const LOCATE_FAILURE_MESSAGES: Record<LocateFailure, string> = {
  denied:
    'Location access is off. You can enable it in your browser settings, or search for a city above.',
  timeout: 'Finding your location took too long. Please try again.',
  unsupported: 'This browser doesn’t support location. Try searching for your city instead.',
  unavailable: 'We couldn’t determine your location right now. Please try again.',
}

export default function App() {
  const [storedLocation] = useState<Place | null>(() => loadLocation())
  const [place, setPlace] = useState<Place>(storedLocation ?? DEFAULT_PLACE)
  const [recentPlaces, setRecentPlaces] = useState<Place[]>(() => loadRecentPlaces())
  const [isLocating, setIsLocating] = useState(false)
  const [notice, setNotice] = useState<NoticeData | null>(null)
  const geolocationAbort = useRef<AbortController | null>(null)
  const locateAttempted = useRef(false)
  const locateSequence = useRef(0)
  const userChosePlace = useRef(false)

  const { theme, toggleTheme } = useTheme()
  const { unit, setUnit } = useUnits()
  const { data, error, status, isRefreshing, refresh } = useWeather(place)
  const now = useNow()

  // The built-in fallback is a demo city, not a choice — only persist places the
  // visitor picked or that were resolved from their own location.
  useEffect(() => {
    if (place.source !== 'default') saveLocation(place)
  }, [place])

  useEffect(
    () => () => {
      geolocationAbort.current?.abort()
    },
    [],
  )

  const showNotice = useCallback((message: string, tone: NoticeData['tone'] = 'info') => {
    setNotice({ id: Date.now(), message, tone })
  }, [])

  const dismissNotice = useCallback(() => setNotice(null), [])

  const selectPlace = useCallback(
    (next: Place, origin: 'ui' | 'geolocation' = 'ui') => {
      if (origin === 'ui') {
        // A deliberate choice wins over any location lookup still in flight.
        userChosePlace.current = true
        locateSequence.current += 1
        geolocationAbort.current?.abort()
        geolocationAbort.current = null
        setIsLocating(false)
      }

      setPlace(next)

      if (next.source === 'search' || next.source === 'recent') {
        setRecentPlaces((current) => {
          const updated = addRecentPlace(current, { ...next, source: 'recent' })
          saveRecentPlaces(updated)
          return updated
        })
      }

      if (window.scrollY > 260) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
      }
    },
    [],
  )

  const locate = useCallback(
    (mode: 'manual' | 'auto') => {
      locateAttempted.current = true
      const sequence = ++locateSequence.current
      setIsLocating(true)

      // When precise location is unavailable or declined, try the visitor's
      // approximate network area before giving up.
      const tryApproximate = (failure: LocateFailure) => {
        if (sequence !== locateSequence.current) return

        const controller = new AbortController()
        geolocationAbort.current = controller
        const timeout = window.setTimeout(() => controller.abort(), 7000)

        locateByNetwork(controller.signal)
          .then((place) => {
            if (sequence !== locateSequence.current) return

            if (place) {
              selectPlace(place, 'geolocation')
              if (mode === 'manual') {
                showNotice(
                  failure === 'denied'
                    ? 'Precise location is off, so Weatherly used your approximate area from your network. Enable location access for a sharper read.'
                    : 'Weatherly used your approximate area from your network. Enable location access for a sharper read.',
                  'info',
                )
              }
              return
            }

            if (mode === 'manual') showNotice(LOCATE_FAILURE_MESSAGES[failure], 'warning')
          })
          .finally(() => {
            window.clearTimeout(timeout)
            if (geolocationAbort.current === controller) geolocationAbort.current = null
            if (sequence === locateSequence.current) setIsLocating(false)
          })
      }

      const requestPrecise = () => {
        if (sequence !== locateSequence.current) return

        navigator.geolocation.getCurrentPosition(
          (position) => {
            if (sequence !== locateSequence.current) return

            const { latitude, longitude } = position.coords
            const controller = new AbortController()
            geolocationAbort.current = controller
            const timeout = window.setTimeout(() => controller.abort(), 7000)

            reverseGeocode(latitude, longitude, controller.signal)
              .then((resolved) => {
                if (sequence !== locateSequence.current) return
                selectPlace(resolved ?? fallbackPlace(latitude, longitude), 'geolocation')
              })
              .catch(() => {
                if (sequence !== locateSequence.current) return
                selectPlace(fallbackPlace(latitude, longitude), 'geolocation')
              })
              .finally(() => {
                window.clearTimeout(timeout)
                if (geolocationAbort.current === controller) geolocationAbort.current = null
                if (sequence === locateSequence.current) setIsLocating(false)
              })
          },
          (geoError) => {
            if (sequence !== locateSequence.current) return

            const failure: LocateFailure =
              geoError.code === geoError.PERMISSION_DENIED
                ? 'denied'
                : geoError.code === geoError.TIMEOUT
                  ? 'timeout'
                  : 'unavailable'
            tryApproximate(failure)
          },
          { enableHighAccuracy: false, timeout: 12_000, maximumAge: 5 * 60 * 1000 },
        )
      }

      if (!('geolocation' in navigator)) {
        tryApproximate('unsupported')
        return
      }

      // A remembered denial should fall straight through instead of waiting on a
      // request the browser will never show.
      if (navigator.permissions?.query) {
        navigator.permissions
          .query({ name: 'geolocation' })
          .then((status) => {
            if (sequence !== locateSequence.current) return
            if (status.state === 'denied') tryApproximate('denied')
            else requestPrecise()
          })
          .catch(requestPrecise)
        return
      }

      requestPrecise()
    },
    [selectPlace, showNotice],
  )

  const handleUseLocation = useCallback(() => locate('manual'), [locate])

  // On a first visit, quietly start from the visitor's own sky: precise location
  // when allowed, otherwise an approximate network area, otherwise the default.
  useEffect(() => {
    if (locateAttempted.current) return
    if (storedLocation && storedLocation.source !== 'default') return

    const timer = window.setTimeout(() => {
      if (locateAttempted.current || userChosePlace.current) return
      locate('auto')
    }, 600)

    return () => window.clearTimeout(timer)
  }, [locate, storedLocation])

  const zone = data?.timezone ?? place.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
  const localNow = zonedParts(zone, now)
  const nowMinutes = localNow.hour * 60 + localNow.minute

  const headline = data
    ? getHeadline(data.current.weatherCode, data.current.isDay)
    : status === 'error'
      ? 'The sky is out of reach.'
      : 'Reading the sky…'

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#main"
        className="focus-ring sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:text-ink focus:shadow-pop"
      >
        Skip to forecast
      </a>

      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px] bg-[radial-gradient(70%_100%_at_50%_0%,rgb(var(--sage)/0.12),transparent_72%)]"
        aria-hidden="true"
      />

      <Navbar
        place={place}
        recentPlaces={recentPlaces}
        unit={unit}
        theme={theme}
        isLocating={isLocating}
        onSelectPlace={selectPlace}
        onUseLocation={handleUseLocation}
        onUnitChange={setUnit}
        onToggleTheme={toggleTheme}
      />

      <main id="main" className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <section className="flex flex-col gap-4 pb-5 pt-8 sm:flex-row sm:items-end sm:justify-between sm:pb-6 sm:pt-10">
            <div className="min-w-0">
              <p className="eyebrow truncate">
                {greeting(localNow.hour)}
                <span className="mx-1.5 text-line" aria-hidden="true">
                  ·
                </span>
                {place.name}
              </p>
              <h1 className="mt-2 font-display text-[25px] font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[29px]">
                {headline}
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={refresh}
                disabled={!data || isRefreshing}
                className="focus-ring inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-[11.5px] font-medium text-muted transition-colors duration-200 hover:bg-sunken hover:text-ink disabled:cursor-default disabled:opacity-60"
                aria-label="Refresh weather data"
              >
                <RefreshCw
                  className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')}
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>
                  {isRefreshing
                    ? 'Refreshing…'
                    : data
                      ? relativeUpdated(data.fetchedAt, now.getTime())
                      : status === 'error'
                        ? 'Not updated'
                        : 'Loading forecast…'}
                </span>
              </button>
            </div>
          </section>

          {error && data && (
            <div
              role="status"
              className="mb-4 flex flex-wrap items-start gap-2.5 rounded-2xl border border-khaki/45 bg-khaki/10 px-4 py-3 text-[12.5px] leading-relaxed text-body sm:mb-5"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(var(--sun-deep))]"
                strokeWidth={2}
                aria-hidden="true"
              />
              <p className="min-w-0 flex-1">
                <span className="font-semibold text-ink">Couldn’t refresh.</span> {error} Showing the
                most recent forecast.
              </p>
              <button
                type="button"
                onClick={refresh}
                className="focus-ring rounded-md text-[12px] font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
              >
                Retry
              </button>
            </div>
          )}

          <div className="pb-2">
            {!data && status === 'error' ? (
              <ErrorState
                message={error ?? 'The weather service is unavailable right now.'}
                placeName={place.name}
                onRetry={refresh}
              />
            ) : !data ? (
              <LoadingSkeleton />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 lg:gap-5">
                <div className="md:col-span-7">
                  <CurrentWeatherCard place={place} data={data} unit={unit} now={now} />
                </div>
                <div className="md:col-span-5">
                  <SunriseSunsetCard
                    sunrise={data.daily[0].sunrise}
                    sunset={data.daily[0].sunset}
                    nowMinutes={nowMinutes}
                  />
                </div>
                <div className="md:col-span-12">
                  <HourlyForecast hours={data.hourly} unit={unit} />
                </div>
                <div className="md:col-span-12 lg:col-span-7">
                  <WeeklyForecast days={data.daily} unit={unit} />
                </div>
                <div className="md:col-span-12 lg:col-span-5">
                  <WeatherDetails current={data.current} unit={unit} />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer timezone={data?.timezone} timezoneAbbreviation={data?.timezoneAbbreviation} />

      <Notice notice={notice} onDismiss={dismissNotice} />
    </div>
  )
}
