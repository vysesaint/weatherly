export type TempUnit = 'c' | 'f'
export type Theme = 'light' | 'dark'

export type PlaceSource = 'search' | 'geolocation' | 'approximate' | 'default' | 'recent'

export interface Place {
  /** Stable identifier, e.g. `geo:38.7167,-9.1333` or `place:2267057`. */
  id: string
  name: string
  country: string
  countryCode?: string
  admin1?: string
  latitude: number
  longitude: number
  /** IANA timezone when known (search results include it). */
  timezone?: string
  source?: PlaceSource
}

export interface CurrentConditions {
  /** Local ISO time without offset, e.g. `2026-12-15T09:15`. */
  time: string
  temperature: number
  apparentTemperature: number
  humidity: number
  isDay: boolean
  precipitation: number
  weatherCode: number
  cloudCover: number
  /** Mean sea-level pressure in hPa. */
  pressure: number
  /** Wind speed in km/h. */
  windSpeed: number
  /** Wind direction in degrees (meteorological, 0 = from the north). */
  windDirection: number
  /** Horizontal visibility in metres. */
  visibility: number
  /** UV index at the current hour. */
  uvIndex: number
}

export interface HourPoint {
  time: string
  temperature: number
  weatherCode: number
  isDay: boolean
  /** Precipitation probability in percent (0–100). */
  precipitationProbability: number
}

export interface DayPoint {
  date: string
  weatherCode: number
  max: number
  min: number
  sunrise: string
  sunset: string
  uvIndexMax: number
  precipitationProbability: number
}

export interface WeatherSnapshot {
  timezone: string
  timezoneAbbreviation: string
  utcOffsetSeconds: number
  current: CurrentConditions
  /** The next 24 hours, beginning with the current hour. */
  hourly: HourPoint[]
  /** Seven days, beginning with today in the location's timezone. */
  daily: DayPoint[]
  fetchedAt: number
}

export type FetchStatus = 'loading' | 'refreshing' | 'success' | 'error'
