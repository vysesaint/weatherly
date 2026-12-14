import type {
  CurrentConditions,
  DayPoint,
  HourPoint,
  Place,
  WeatherSnapshot,
} from '../types/weather'

const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast'
const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search'
const REVERSE_ENDPOINT = 'https://api.bigdatacloud.net/data/reverse-geocode-client'
const NETWORK_LOCATE_ENDPOINT = 'https://ipwho.is/'

export class ApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface RawCurrent {
  time?: string
  temperature_2m?: number
  relative_humidity_2m?: number
  apparent_temperature?: number
  is_day?: number
  precipitation?: number
  weather_code?: number
  cloud_cover?: number
  pressure_msl?: number
  wind_speed_10m?: number
  wind_direction_10m?: number
}

interface RawHourly {
  time?: string[]
  temperature_2m?: Array<number | null>
  weather_code?: Array<number | null>
  precipitation_probability?: Array<number | null>
  visibility?: Array<number | null>
  uv_index?: Array<number | null>
  is_day?: Array<number | null>
}

interface RawDaily {
  time?: string[]
  weather_code?: Array<number | null>
  temperature_2m_max?: Array<number | null>
  temperature_2m_min?: Array<number | null>
  sunrise?: Array<string | null>
  sunset?: Array<string | null>
  uv_index_max?: Array<number | null>
  precipitation_probability_max?: Array<number | null>
}

interface RawForecast {
  timezone?: string
  timezone_abbreviation?: string
  utc_offset_seconds?: number
  current?: RawCurrent
  hourly?: RawHourly
  daily?: RawDaily
}

interface RawGeocodingResult {
  id?: number
  name?: string
  country?: string
  country_code?: string
  admin1?: string
  latitude?: number
  longitude?: number
  timezone?: string
  population?: number
}

interface RawGeocodingResponse {
  results?: RawGeocodingResult[]
}

interface RawReverseResponse {
  city?: string
  locality?: string
  principalSubdivision?: string
  countryName?: string
  countryCode?: string
}

interface RawNetworkLocation {
  success?: boolean
  city?: string
  region?: string
  country?: string
  country_code?: string
  latitude?: number
  longitude?: number
  timezone?: { id?: string }
}

function numberOr(value: number | null | undefined, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      signal,
      headers: { Accept: 'application/json' },
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError('offline')
  }

  if (!response.ok) {
    throw new ApiError(`The weather service returned ${response.status}.`, response.status)
  }

  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError('The weather service sent an unexpected response.')
  }
}

function buildForecastUrl(place: Place): string {
  const params = new URLSearchParams({
    latitude: place.latitude.toFixed(4),
    longitude: place.longitude.toFixed(4),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'weather_code',
      'precipitation_probability',
      'visibility',
      'uv_index',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_probability_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    precipitation_unit: 'mm',
  })
  return `${FORECAST_ENDPOINT}?${params.toString()}`
}

export async function fetchForecast(place: Place, signal?: AbortSignal): Promise<WeatherSnapshot> {
  const raw = await fetchJson<RawForecast>(buildForecastUrl(place), signal)

  if (!raw.current || !raw.hourly?.time?.length || !raw.daily?.time?.length) {
    throw new ApiError('The forecast for this place is incomplete.')
  }

  const current = raw.current
  const timezone = raw.timezone || place.timezone || 'UTC'
  const currentTime = current.time ?? raw.hourly.time[0]

  const hourIndex = Math.max(
    0,
    raw.hourly.time.findIndex((time) => time.slice(0, 13) === currentTime.slice(0, 13)),
  )
  const hourlyTime = raw.hourly.time
  const hourlyTemperature = raw.hourly.temperature_2m ?? []
  const hourlyCode = raw.hourly.weather_code ?? []
  const hourlyPrecip = raw.hourly.precipitation_probability ?? []
  const hourlyVisibility = raw.hourly.visibility ?? []
  const hourlyUv = raw.hourly.uv_index ?? []
  const hourlyIsDay = raw.hourly.is_day ?? []

  const hourly: HourPoint[] = hourlyTime
    .slice(hourIndex, hourIndex + 24)
    .map((time, offset) => {
      const index = hourIndex + offset
      return {
        time,
        temperature: numberOr(hourlyTemperature[index]),
        weatherCode: numberOr(hourlyCode[index]),
        precipitationProbability: numberOr(hourlyPrecip[index]),
        isDay: numberOr(hourlyIsDay[index], 1) === 1,
      }
    })

  if (hourly.length === 0) {
    throw new ApiError('The hourly forecast for this place is unavailable.')
  }

  // The current observation is finer-grained than the hourly series; keep the
  // "Now" cell consistent with the conditions shown in the hero card.
  hourly[0] = {
    ...hourly[0],
    temperature: numberOr(current.temperature_2m, hourly[0].temperature),
    weatherCode: numberOr(current.weather_code, hourly[0].weatherCode),
    isDay: numberOr(current.is_day, 1) === 1,
  }

  const dailyTime = raw.daily.time
  const dailyCode = raw.daily.weather_code ?? []
  const dailyMax = raw.daily.temperature_2m_max ?? []
  const dailyMin = raw.daily.temperature_2m_min ?? []
  const dailySunrise = raw.daily.sunrise ?? []
  const dailySunset = raw.daily.sunset ?? []
  const dailyUv = raw.daily.uv_index_max ?? []
  const dailyPrecip = raw.daily.precipitation_probability_max ?? []

  const daily: DayPoint[] = dailyTime.slice(0, 7).map((date, index) => ({
    date,
    weatherCode: numberOr(dailyCode[index]),
    max: numberOr(dailyMax[index]),
    min: numberOr(dailyMin[index]),
    sunrise: dailySunrise[index] ?? '',
    sunset: dailySunset[index] ?? '',
    uvIndexMax: numberOr(dailyUv[index]),
    precipitationProbability: numberOr(dailyPrecip[index]),
  }))

  if (daily.length === 0 || !daily[0].sunrise || !daily[0].sunset) {
    throw new ApiError('Sunrise and sunset data is unavailable for this place.')
  }

  const conditions: CurrentConditions = {
    time: currentTime,
    temperature: numberOr(current.temperature_2m),
    apparentTemperature: numberOr(current.apparent_temperature, numberOr(current.temperature_2m)),
    humidity: numberOr(current.relative_humidity_2m),
    isDay: numberOr(current.is_day, 1) === 1,
    precipitation: numberOr(current.precipitation),
    weatherCode: numberOr(current.weather_code),
    cloudCover: numberOr(current.cloud_cover),
    pressure: numberOr(current.pressure_msl, 1013),
    windSpeed: numberOr(current.wind_speed_10m),
    windDirection: numberOr(current.wind_direction_10m),
    visibility: numberOr(hourlyVisibility[hourIndex], 10000),
    uvIndex: numberOr(hourlyUv[hourIndex], numberOr(dailyUv[0])),
  }

  return {
    timezone,
    timezoneAbbreviation: raw.timezone_abbreviation ?? '',
    utcOffsetSeconds: raw.utc_offset_seconds ?? 0,
    current: conditions,
    hourly,
    daily,
    fetchedAt: Date.now(),
  }
}

function searchLanguage(): string {
  try {
    return navigator.language.split('-')[0] || 'en'
  } catch {
    return 'en'
  }
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const params = new URLSearchParams({
    name: query.trim(),
    count: '7',
    language: searchLanguage(),
    format: 'json',
  })

  const raw = await fetchJson<RawGeocodingResponse>(
    `${GEOCODING_ENDPOINT}?${params.toString()}`,
    signal,
  )

  if (!raw.results?.length) return []

  const seen = new Set<string>()
  const candidates: Array<{ place: Place; population: number }> = []

  for (const result of raw.results) {
    if (
      !result.name ||
      typeof result.latitude !== 'number' ||
      typeof result.longitude !== 'number'
    ) {
      continue
    }
    const id = `place:${result.id ?? `${result.latitude},${result.longitude}`}`
    if (seen.has(id)) continue
    seen.add(id)
    candidates.push({
      population: numberOr(result.population),
      place: {
        id,
        name: result.name,
        country: result.country ?? '',
        countryCode: result.country_code,
        admin1: result.admin1,
        latitude: result.latitude,
        longitude: result.longitude,
        timezone: result.timezone,
        source: 'search',
      },
    })
  }

  // Open-Meteo matches partial names loosely; lead with the largest, best-known
  // places so major cities are never buried under tiny namesakes.
  return candidates
    .sort((a, b) => b.population - a.population)
    .map((candidate) => candidate.place)
}

/**
 * Turns coordinates into a friendly place name. If the lookup is unavailable,
 * the caller can still use the coordinates with a generic label.
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<Place | null> {
  const params = new URLSearchParams({
    latitude: latitude.toFixed(4),
    longitude: longitude.toFixed(4),
    localityLanguage: 'en',
  })

  try {
    const raw = await fetchJson<RawReverseResponse>(
      `${REVERSE_ENDPOINT}?${params.toString()}`,
      signal,
    )
    const name = raw.city || raw.locality || raw.principalSubdivision
    if (!name) return null
    return {
      id: `geo:${latitude.toFixed(4)},${longitude.toFixed(4)}`,
      name,
      country: raw.countryName ?? '',
      countryCode: raw.countryCode,
      admin1:
        raw.principalSubdivision && raw.principalSubdivision !== name
          ? raw.principalSubdivision
          : undefined,
      latitude,
      longitude,
      source: 'geolocation',
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    return null
  }
}

/**
 * Approximate, permission-free location: asks a lightweight IP lookup for the
 * rough city behind the connection. Used only when precise geolocation is
 * unavailable or declined, and never persisted as an exact position.
 */
export async function locateByNetwork(signal?: AbortSignal): Promise<Place | null> {
  try {
    const raw = await fetchJson<RawNetworkLocation>(NETWORK_LOCATE_ENDPOINT, signal)
    if (
      raw.success === false ||
      typeof raw.latitude !== 'number' ||
      typeof raw.longitude !== 'number' ||
      !Number.isFinite(raw.latitude) ||
      !Number.isFinite(raw.longitude)
    ) {
      return null
    }

    const name = raw.city || raw.region
    if (!name) return null

    return {
      id: `net:${raw.latitude.toFixed(3)},${raw.longitude.toFixed(3)}`,
      name,
      country: raw.country ?? '',
      countryCode: raw.country_code,
      admin1: raw.region && raw.region !== name ? raw.region : undefined,
      latitude: raw.latitude,
      longitude: raw.longitude,
      timezone: raw.timezone?.id,
      source: 'approximate',
    }
  } catch {
    return null
  }
}
