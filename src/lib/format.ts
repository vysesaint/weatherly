const formatterCache = new Map<string, Intl.DateTimeFormat>()

function formatter(key: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const cacheKey = `${key}:${JSON.stringify(options)}`
  const cached = formatterCache.get(cacheKey)
  if (cached) return cached
  const created = new Intl.DateTimeFormat(undefined, options)
  formatterCache.set(cacheKey, created)
  return created
}

export interface LocalIsoParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

/** Parses Open-Meteo's offset-less local timestamps without timezone drift. */
export function parseLocalIso(iso: string): LocalIsoParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso)
  if (!match) return null
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
  }
}

function pseudoUtc(parts: LocalIsoParts): Date {
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute))
}

/** Formats a location-local timestamp as a clock time, respecting the visitor's locale. */
export function formatLocalTime(iso: string): string {
  const parts = parseLocalIso(iso)
  if (!parts) return '—'
  return formatter('short-time', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(pseudoUtc(parts))
}

/** Formats a location-local timestamp as an hour label, e.g. `3 PM` or `15:00`. */
export function formatLocalHour(iso: string): string {
  const parts = parseLocalIso(iso)
  if (!parts) return '—'
  return formatter('hour', {
    hour: 'numeric',
    timeZone: 'UTC',
  }).format(pseudoUtc(parts))
}

/** Weekday label for a `YYYY-MM-DD` date, e.g. `Tue`. */
export function formatWeekday(date: string, long = false): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date)
  if (!match) return '—'
  const value = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12))
  return formatter(long ? 'weekday-long' : 'weekday-short', {
    weekday: long ? 'long' : 'short',
    timeZone: 'UTC',
  }).format(value)
}

/** `15 December` for a `YYYY-MM-DD` date. */
export function formatDayMonth(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date)
  if (!match) return '—'
  const value = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12))
  return formatter('day-month', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(value)
}

interface ZonedParts {
  hour: number
  minute: number
  weekday: string
  weekdayShort: string
  dateLabel: string
  shortDateLabel: string
  clock: string
}

export function zonedParts(timezone: string, date = new Date()): ZonedParts {
  const parts = formatter('zoned', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hourCycle: 'h23',
  }).formatToParts(date)

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ''

  let hour = Number(get('hour'))
  if (hour === 24) hour = 0
  const minute = Number(get('minute'))

  const shortParts = formatter('zoned-short', {
    timeZone: timezone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).formatToParts(date)
  const getShort = (type: Intl.DateTimeFormatPartTypes) =>
    shortParts.find((part) => part.type === type)?.value ?? ''

  return {
    hour,
    minute,
    weekday: get('weekday'),
    weekdayShort: getShort('weekday'),
    dateLabel: `${get('day')} ${get('month')}`,
    shortDateLabel: `${getShort('day')} ${getShort('month')}`,
    clock: formatter('zoned-clock', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
    }).format(date),
  }
}

export function greeting(hour: number): string {
  if (hour < 5) return 'Good night'
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  if (hour < 22) return 'Good evening'
  return 'Good night'
}

export function minutesOfLocalIso(iso: string): number {
  const parts = parseLocalIso(iso)
  if (!parts) return 0
  return parts.hour * 60 + parts.minute
}

/** `2h 14m`, `48m`, or `3h`. */
export function formatDuration(totalMinutes: number): string {
  const minutes = Math.max(0, Math.round(totalMinutes))
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest}m`
  if (rest === 0) return `${hours}h`
  return `${hours}h ${rest}m`
}

export interface DaylightInfo {
  /** 0 before sunrise, 1 after sunset, otherwise fraction of the day elapsed. */
  progress: number
  state: 'before' | 'daylight' | 'after'
  duration: string
  caption: string
  sunrise: string
  sunset: string
}

export function daylightInfo(sunrise: string, sunset: string, nowMinutes: number): DaylightInfo {
  const rise = minutesOfLocalIso(sunrise)
  const set = minutesOfLocalIso(sunset)
  const length = Math.max(set - rise, 0)
  const sunriseLabel = formatLocalTime(sunrise)
  const sunsetLabel = formatLocalTime(sunset)

  if (nowMinutes < rise) {
    return {
      progress: 0,
      state: 'before',
      duration: formatDuration(length),
      caption: `Sunrise in ${formatDuration(rise - nowMinutes)}`,
      sunrise: sunriseLabel,
      sunset: sunsetLabel,
    }
  }

  if (nowMinutes >= set) {
    return {
      progress: 1,
      state: 'after',
      duration: formatDuration(length),
      caption: `The sun set at ${sunsetLabel}`,
      sunrise: sunriseLabel,
      sunset: sunsetLabel,
    }
  }

  const elapsed = nowMinutes - rise
  return {
    progress: length === 0 ? 1 : elapsed / length,
    state: 'daylight',
    duration: formatDuration(length),
    caption: `${formatDuration(set - nowMinutes)} of daylight left`,
    sunrise: sunriseLabel,
    sunset: sunsetLabel,
  }
}

export function relativeUpdated(fetchedAt: number, now = Date.now()): string {
  const minutes = Math.floor((now - fetchedAt) / 60000)
  if (minutes < 1) return 'Updated just now'
  if (minutes === 1) return 'Updated 1 min ago'
  if (minutes < 60) return `Updated ${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  return `Updated ${hours}h ago`
}
