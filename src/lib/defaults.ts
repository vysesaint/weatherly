import type { Place } from '../types/weather'

/**
 * A gentle, intentional fallback: Lisbon in winter, the app's home city.
 * Coordinates match the Open-Meteo geocoding entry for Lisbon, Portugal.
 */
export const DEFAULT_PLACE: Place = {
  id: 'place:2267057',
  name: 'Lisbon',
  country: 'Portugal',
  countryCode: 'PT',
  admin1: 'Lisbon District',
  latitude: 38.72509,
  longitude: -9.1498,
  timezone: 'Europe/Lisbon',
  source: 'default',
}
