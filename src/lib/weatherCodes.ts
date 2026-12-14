export type WeatherKind =
  | 'clear'
  | 'partly'
  | 'cloudy'
  | 'overcast'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'showers'
  | 'snow'
  | 'thunder'

export type IllustrationVariant =
  | 'clear-day'
  | 'clear-night'
  | 'partly-day'
  | 'partly-night'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'showers-day'
  | 'showers-night'
  | 'snow'
  | 'thunder'

export interface WeatherCodeInfo {
  /** Full description used in the hero and weekly list. */
  label: string
  /** Compact description for tight spaces. */
  short: string
  kind: WeatherKind
}

const WEATHER_CODES: Record<number, WeatherCodeInfo> = {
  0: { label: 'Clear sky', short: 'Clear', kind: 'clear' },
  1: { label: 'Mainly clear', short: 'Mainly clear', kind: 'clear' },
  2: { label: 'Partly cloudy', short: 'Partly cloudy', kind: 'partly' },
  3: { label: 'Overcast', short: 'Overcast', kind: 'overcast' },
  45: { label: 'Fog', short: 'Fog', kind: 'fog' },
  48: { label: 'Rime fog', short: 'Rime fog', kind: 'fog' },
  51: { label: 'Light drizzle', short: 'Drizzle', kind: 'drizzle' },
  53: { label: 'Drizzle', short: 'Drizzle', kind: 'drizzle' },
  55: { label: 'Dense drizzle', short: 'Drizzle', kind: 'drizzle' },
  56: { label: 'Freezing drizzle', short: 'Freezing drizzle', kind: 'drizzle' },
  57: { label: 'Freezing drizzle', short: 'Freezing drizzle', kind: 'drizzle' },
  61: { label: 'Light rain', short: 'Light rain', kind: 'rain' },
  63: { label: 'Moderate rain', short: 'Rain', kind: 'rain' },
  65: { label: 'Heavy rain', short: 'Heavy rain', kind: 'rain' },
  66: { label: 'Freezing rain', short: 'Freezing rain', kind: 'rain' },
  67: { label: 'Freezing rain', short: 'Freezing rain', kind: 'rain' },
  71: { label: 'Light snow', short: 'Light snow', kind: 'snow' },
  73: { label: 'Snowfall', short: 'Snow', kind: 'snow' },
  75: { label: 'Heavy snow', short: 'Heavy snow', kind: 'snow' },
  77: { label: 'Snow grains', short: 'Snow grains', kind: 'snow' },
  80: { label: 'Light showers', short: 'Showers', kind: 'showers' },
  81: { label: 'Rain showers', short: 'Showers', kind: 'showers' },
  82: { label: 'Violent showers', short: 'Heavy showers', kind: 'showers' },
  85: { label: 'Snow showers', short: 'Snow showers', kind: 'snow' },
  86: { label: 'Heavy snow showers', short: 'Snow showers', kind: 'snow' },
  95: { label: 'Thunderstorm', short: 'Thunderstorm', kind: 'thunder' },
  96: { label: 'Thunderstorm with hail', short: 'Storm & hail', kind: 'thunder' },
  99: { label: 'Thunderstorm with hail', short: 'Storm & hail', kind: 'thunder' },
}

const UNKNOWN: WeatherCodeInfo = { label: 'Unsettled', short: 'Unsettled', kind: 'cloudy' }

export function getWeatherInfo(code: number): WeatherCodeInfo {
  return WEATHER_CODES[code] ?? UNKNOWN
}

export function getIllustrationVariant(
  kind: WeatherKind,
  isDay: boolean,
): IllustrationVariant {
  switch (kind) {
    case 'clear':
      return isDay ? 'clear-day' : 'clear-night'
    case 'partly':
      return isDay ? 'partly-day' : 'partly-night'
    case 'cloudy':
    case 'overcast':
      return 'cloudy'
    case 'showers':
      return isDay ? 'showers-day' : 'showers-night'
    default:
      return kind
  }
}

const HEADLINES: Record<WeatherKind, { day: string; night: string }> = {
  clear: { day: 'Not a cloud in sight.', night: 'A clear, quiet night.' },
  partly: { day: 'A few clouds drifting by.', night: 'Clouds drifting past the moon.' },
  cloudy: { day: 'Soft clouds overhead.', night: 'A still, cloudy night.' },
  overcast: { day: 'A calm, grey blanket overhead.', night: 'A still, cloudy night.' },
  fog: { day: 'The city wrapped in a little fog.', night: 'Fog settling in for the night.' },
  drizzle: { day: 'A little drizzle in the air.', night: 'Light drizzle through the evening.' },
  rain: { day: 'Rainy — best enjoyed from indoors.', night: 'Rain tapping at the window.' },
  showers: { day: 'Passing showers on the way.', night: 'Showers drifting through tonight.' },
  snow: { day: 'Snow falling softly.', night: 'Snow drifting through the night.' },
  thunder: { day: 'Thunder rolling overhead.', night: 'A stormy night out there.' },
}

export function getHeadline(code: number, isDay: boolean): string {
  const info = getWeatherInfo(code)
  return isDay ? HEADLINES[info.kind].day : HEADLINES[info.kind].night
}

/** Short, human-readable advisory for the current UV index. */
export function describeUv(index: number): string {
  if (index < 0.5) return 'Minimal'
  if (index < 3) return 'Low'
  if (index < 6) return 'Moderate'
  if (index < 8) return 'High'
  if (index < 11) return 'Very high'
  return 'Extreme'
}

export function describeHumidity(percent: number): string {
  if (percent < 30) return 'Dry air'
  if (percent < 60) return 'Comfortable'
  if (percent < 80) return 'A little humid'
  return 'Muggy'
}

export function describeCloudCover(percent: number): string {
  if (percent < 10) return 'Clear skies'
  if (percent < 40) return 'Mostly clear'
  if (percent < 75) return 'Partly cloudy'
  if (percent < 95) return 'Mostly cloudy'
  return 'Overcast'
}

export function describePressure(hPa: number): string {
  if (hPa < 1000) return 'Low'
  if (hPa < 1013) return 'Slightly low'
  if (hPa <= 1025) return 'Settled'
  return 'High'
}
