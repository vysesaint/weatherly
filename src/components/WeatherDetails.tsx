import { Cloud, Droplets, Eye, Gauge, Sun, Wind } from 'lucide-react'
import type { CurrentConditions, TempUnit } from '../types/weather'
import {
  compassDirection,
  describeWind,
  pressure,
  visibility,
  windSpeed,
  windUnit,
} from '../lib/units'
import {
  describeCloudCover,
  describeHumidity,
  describePressure,
  describeUv,
} from '../lib/weatherCodes'
import { WeatherMetricCard } from './WeatherMetricCard'

interface WeatherDetailsProps {
  current: CurrentConditions
  unit: TempUnit
}

function visibilityCaption(meters: number): string {
  if (meters >= 15000) return 'Long, clear views'
  if (meters >= 8000) return 'Clear views'
  if (meters >= 3000) return 'A little haze'
  return 'Reduced visibility'
}

export function WeatherDetails({ current, unit }: WeatherDetailsProps) {
  const humidity = Math.round(current.humidity)
  const uv = current.uvIndex
  const uvDisplay = uv < 10 ? uv.toFixed(1).replace(/\.0$/, '') : String(Math.round(uv))
  const wind = windSpeed(current.windSpeed, unit)
  const windDirection = compassDirection(current.windDirection)
  const sight = visibility(current.visibility, unit)
  const airPressure = pressure(current.pressure, unit)
  const cloudCover = Math.round(current.cloudCover)

  return (
    <section
      className="enter card h-full p-5 sm:p-6"
      style={{ animationDelay: '280ms' }}
      aria-label="Current weather details"
    >
      <header>
        <p className="eyebrow">Atmosphere</p>
        <h2 className="mt-1.5 font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">
          Weather details
        </h2>
      </header>

      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
        <WeatherMetricCard
          icon={Droplets}
          label="Humidity"
          value={String(humidity)}
          unit="%"
          caption={describeHumidity(humidity)}
          progress={humidity}
        />
        <WeatherMetricCard
          icon={Wind}
          label="Wind"
          value={String(wind)}
          unit={windUnit(unit)}
          caption={`${windDirection} · ${describeWind(current.windSpeed)}`}
          progress={Math.min(100, (current.windSpeed / 60) * 100)}
        />
        <WeatherMetricCard
          icon={Sun}
          label="UV index"
          value={uvDisplay}
          caption={describeUv(uv)}
          progress={Math.min(100, (uv / 11) * 100)}
          tone={uv >= 3 ? 'sun' : 'sage'}
        />
        <WeatherMetricCard
          icon={Eye}
          label="Visibility"
          value={sight.value}
          unit={sight.unit}
          caption={visibilityCaption(current.visibility)}
          progress={Math.min(100, (current.visibility / 20000) * 100)}
        />
        <WeatherMetricCard
          icon={Gauge}
          label="Pressure"
          value={airPressure.value}
          unit={airPressure.unit}
          caption={`${describePressure(current.pressure)} · sea level`}
          progress={Math.min(100, Math.max(0, ((current.pressure - 980) / 60) * 100))}
        />
        <WeatherMetricCard
          icon={Cloud}
          label="Cloud cover"
          value={String(cloudCover)}
          unit="%"
          caption={describeCloudCover(cloudCover)}
          progress={cloudCover}
        />
      </div>
    </section>
  )
}
