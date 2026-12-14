import type { TempUnit } from '../types/weather'

export const isImperial = (unit: TempUnit): boolean => unit === 'f'

/** Rounds a Celsius value for display in the chosen unit. */
export function temperature(celsius: number, unit: TempUnit): number {
  const value = unit === 'f' ? (celsius * 9) / 5 + 32 : celsius
  return Math.round(value)
}

export function temperatureLabel(celsius: number, unit: TempUnit): string {
  return `${temperature(celsius, unit)}°`
}

export function temperatureSpoken(celsius: number, unit: TempUnit): string {
  return `${temperature(celsius, unit)} degrees ${unit === 'f' ? 'Fahrenheit' : 'Celsius'}`
}

export function windSpeed(kmh: number, unit: TempUnit): number {
  return Math.round(unit === 'f' ? kmh * 0.621371 : kmh)
}

export function windUnit(unit: TempUnit): string {
  return unit === 'f' ? 'mph' : 'km/h'
}

export function visibility(meters: number, unit: TempUnit): { value: string; unit: string } {
  if (unit === 'f') {
    const miles = meters / 1609.344
    return { value: miles < 10 ? miles.toFixed(1) : String(Math.round(miles)), unit: 'mi' }
  }
  const km = meters / 1000
  return { value: km < 10 ? km.toFixed(1) : String(Math.round(km)), unit: 'km' }
}

export function pressure(hPa: number, unit: TempUnit): { value: string; unit: string } {
  if (unit === 'f') {
    return { value: (hPa * 0.02953).toFixed(2), unit: 'inHg' }
  }
  return { value: String(Math.round(hPa)), unit: 'hPa' }
}

export const unitSymbol = (unit: TempUnit): string => (unit === 'f' ? '°F' : '°C')

/** Compass points, 16-wind rose. */
const COMPASS = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW',
]

export function compassDirection(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360
  return COMPASS[Math.round(normalized / 22.5) % 16]
}

export function describeWind(kmh: number): string {
  if (kmh < 1) return 'Still'
  if (kmh < 6) return 'Light air'
  if (kmh < 12) return 'A gentle breeze'
  if (kmh < 20) return 'A light breeze'
  if (kmh < 29) return 'A fresh breeze'
  if (kmh < 39) return 'A strong breeze'
  if (kmh < 50) return 'Near gale'
  return 'Gale force'
}
