import type { Place, TempUnit, Theme } from '../types/weather'

const THEME_KEY = 'weatherly.theme'
const UNIT_KEY = 'weatherly.unit'
const LOCATION_KEY = 'weatherly.location'
const RECENT_KEY = 'weatherly.recent'
const MAX_RECENT = 4

function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* Storage can be unavailable in private modes — preferences stay in memory. */
  }
}

export function loadTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_KEY)
    return value === 'dark' || value === 'light' ? value : null
  } catch {
    return null
  }
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* no-op */
  }
}

export function loadUnit(): TempUnit | null {
  try {
    const value = localStorage.getItem(UNIT_KEY)
    return value === 'c' || value === 'f' ? value : null
  } catch {
    return null
  }
}

export function saveUnit(unit: TempUnit): void {
  try {
    localStorage.setItem(UNIT_KEY, unit)
  } catch {
    /* no-op */
  }
}

/** Fahrenheit by default only where it is the everyday convention. */
export function preferredUnit(): TempUnit {
  try {
    const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
    const usesFahrenheit = languages.some(
      (language) => language === 'en-US' || language === 'en-LR' || language === 'my-MM',
    )
    return usesFahrenheit ? 'f' : 'c'
  } catch {
    return 'c'
  }
}

function isPlace(value: unknown): value is Place {
  if (!value || typeof value !== 'object') return false
  const place = value as Record<string, unknown>
  return (
    typeof place.id === 'string' &&
    typeof place.name === 'string' &&
    typeof place.country === 'string' &&
    typeof place.latitude === 'number' &&
    Number.isFinite(place.latitude) &&
    typeof place.longitude === 'number' &&
    Number.isFinite(place.longitude)
  )
}

export function loadLocation(): Place | null {
  const stored = readJson(LOCATION_KEY)
  return isPlace(stored) ? stored : null
}

export function saveLocation(place: Place): void {
  writeJson(LOCATION_KEY, place)
}

export function loadRecentPlaces(): Place[] {
  const stored = readJson(RECENT_KEY)
  if (!Array.isArray(stored)) return []
  return stored.filter(isPlace).slice(0, MAX_RECENT)
}

export function saveRecentPlaces(places: Place[]): void {
  writeJson(RECENT_KEY, places.slice(0, MAX_RECENT))
}

export function addRecentPlace(places: Place[], place: Place): Place[] {
  const key = `${place.name}|${place.country}|${place.latitude.toFixed(2)}|${place.longitude.toFixed(2)}`
  const next = [
    place,
    ...places.filter(
      (item) =>
        `${item.name}|${item.country}|${item.latitude.toFixed(2)}|${item.longitude.toFixed(2)}` !==
        key,
    ),
  ]
  return next.slice(0, MAX_RECENT)
}
