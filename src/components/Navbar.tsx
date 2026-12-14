import type { Place, TempUnit, Theme } from '../types/weather'
import { Brand } from './Brand'
import { LocationSearch } from './LocationSearch'
import { TemperatureUnitToggle } from './TemperatureUnitToggle'
import { ThemeToggle } from './ThemeToggle'

interface NavbarProps {
  place: Place
  recentPlaces: Place[]
  unit: TempUnit
  theme: Theme
  isLocating: boolean
  onSelectPlace: (place: Place) => void
  onUseLocation: () => void
  onUnitChange: (unit: TempUnit) => void
  onToggleTheme: () => void
}

export function Navbar({
  place,
  recentPlaces,
  unit,
  theme,
  isLocating,
  onSelectPlace,
  onUseLocation,
  onUnitChange,
  onToggleTheme,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#main"
          className="focus-ring flex shrink-0 items-center rounded-xl"
          aria-label="Weatherly — back to the forecast"
        >
          <Brand />
        </a>

        <div className="order-last w-full md:order-none md:w-auto md:max-w-[460px] md:flex-1 md:px-2">
          <LocationSearch
            recentPlaces={recentPlaces}
            isLocating={isLocating}
            onSelect={onSelectPlace}
            onUseLocation={onUseLocation}
          />
        </div>

        <div className="ml-auto flex items-center gap-2 md:order-last">
          <TemperatureUnitToggle unit={unit} onChange={onUnitChange} />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        Showing the forecast for {place.name}
        {place.country ? `, ${place.country}` : ''}.
      </span>
    </header>
  )
}
