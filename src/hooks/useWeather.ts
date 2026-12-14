import { useCallback, useEffect, useRef, useState } from 'react'
import type { FetchStatus, Place, WeatherSnapshot } from '../types/weather'
import { ApiError, fetchForecast } from '../lib/api'

const CACHE_TTL = 10 * 60 * 1000
const cache = new Map<string, WeatherSnapshot>()

interface WeatherState {
  key: string | null
  data: WeatherSnapshot | null
  error: string | null
  status: FetchStatus
}

function coordinateKey(place: Place): string {
  return `${place.latitude.toFixed(3)},${place.longitude.toFixed(3)}`
}

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.message === 'offline') {
      return "We couldn't reach Open-Meteo. Check your connection and try again."
    }
    return error.message
  }
  return 'Something unexpected happened while reading the sky. Please try again.'
}

function storeSnapshot(key: string, snapshot: WeatherSnapshot): void {
  if (cache.size > 12) {
    const cutoff = Date.now() - CACHE_TTL
    for (const [cacheKey, entry] of cache) {
      if (entry.fetchedAt < cutoff) cache.delete(cacheKey)
    }
  }
  cache.set(key, snapshot)
}

export function useWeather(place: Place | null) {
  const [state, setState] = useState<WeatherState>({
    key: null,
    data: null,
    error: null,
    status: place ? 'loading' : 'success',
  })
  const [attempt, setAttempt] = useState(0)
  const forceRef = useRef(false)

  useEffect(() => {
    if (!place) return

    const key = coordinateKey(place)
    const cached = cache.get(key)
    const isFresh = Boolean(cached && Date.now() - cached.fetchedAt < CACHE_TTL)
    const force = forceRef.current
    forceRef.current = false

    if (isFresh && cached && !force) {
      setState({ key, data: cached, error: null, status: 'success' })
      return
    }

    setState((previous) => {
      const existing = previous.key === key ? previous.data : null
      return { key, data: existing, error: null, status: existing ? 'refreshing' : 'loading' }
    })

    const controller = new AbortController()

    fetchForecast(place, controller.signal)
      .then((snapshot) => {
        if (controller.signal.aborted) return
        storeSnapshot(key, snapshot)
        setState({ key, data: snapshot, error: null, status: 'success' })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState((previous) => {
          const hasData = previous.key === key && previous.data !== null
          return {
            key,
            data: hasData ? previous.data : null,
            error: errorMessage(error),
            status: hasData ? 'success' : 'error',
          }
        })
      })

    return () => controller.abort()
  }, [place, attempt])

  const refresh = useCallback(() => {
    if (!place) return
    forceRef.current = true
    setAttempt((value) => value + 1)
  }, [place])

  return {
    data: state.data,
    error: state.error,
    status: state.status,
    isLoading: state.status === 'loading',
    isRefreshing: state.status === 'refreshing',
    refresh,
  }
}
