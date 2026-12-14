import type { TempUnit } from '../types/weather'
import { cn } from '../lib/cn'

interface TemperatureUnitToggleProps {
  unit: TempUnit
  onChange: (unit: TempUnit) => void
}

const UNITS: Array<{ value: TempUnit; label: string; spoken: string }> = [
  { value: 'c', label: '°C', spoken: 'Celsius' },
  { value: 'f', label: '°F', spoken: 'Fahrenheit' },
]

export function TemperatureUnitToggle({ unit, onChange }: TemperatureUnitToggleProps) {
  return (
    <div
      role="group"
      aria-label="Temperature unit"
      className="inline-flex h-11 items-center rounded-full border border-line bg-surface p-1"
    >
      {UNITS.map((option) => {
        const active = unit === option.value
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            aria-label={`Show temperatures in ${option.spoken}`}
            title={`Show temperatures in ${option.spoken}`}
            className={cn(
              'focus-ring inline-flex h-9 min-w-[36px] items-center justify-center rounded-full px-2.5 text-[12px] font-semibold transition-colors duration-200',
              active
                ? 'bg-accent text-on-accent shadow-sm'
                : 'text-muted hover:text-ink',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
