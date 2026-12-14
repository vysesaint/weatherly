# Weatherly

**A calmer way to check the sky.** A premium, responsive weather app with a forest-green and cream palette, live Open-Meteo data, and a few quiet details that make checking the forecast feel less like a chore.

**Live site:** https://vysesaint.github.io/weatherly/  
**Source:** https://github.com/vysesaint/weatherly

![Weatherly](public/favicon.svg)

## Highlights

- **Live conditions** for anywhere in the world — temperature, feels-like, today's high and low, and an illustrated sky that reflects the current weather, day or night.
- **24-hour and 7-day forecasts** — a swipeable hourly strip with the current hour highlighted, and a week view with low-to-high temperature ranges.
- **Sunrise & sunset** — a daylight arc that tracks the sun's journey, with daylight remaining or the time since sunset.
- **Thoughtful details** — humidity, wind, UV index, visibility, pressure, and cloud cover, each with a plain-language reading.
- **Fast search** — debounced place autocomplete with keyboard navigation (`/` focuses the field, `↑`/`↓` to browse, `Enter` to select), recent places, and major cities ranked first.
- **Starts where you are** — on a first visit Weatherly asks for your location once and opens on your local forecast. If precise location is unavailable or declined, it falls back to your approximate network area; a saved city or an explicit search is always respected.
- **Optional geolocation** — only runs on a first visit or when you ask for it, with a clear explanation if access is denied or unavailable.
- **°C / °F toggle** — converts temperature, wind speed, visibility, and pressure instantly without refetching.
- **Light & dark themes** — follows your system by default and remembers an explicit choice.
- **Calm, resilient states** — skeleton loading, an illustrated error state with retry, and a stale-data banner that keeps the last forecast on screen if a refresh fails.
- **Accessible and responsive** — semantic landmarks, labelled controls, visible focus rings, reduced-motion support, and no horizontal overflow from 320 px phones to wide desktops.

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) for development and builds
- [Tailwind CSS](https://tailwindcss.com/) with semantic design tokens and a `.dark` theme
- [lucide-react](https://lucide.dev/) icons
- Hand-drawn SVG weather illustrations and animated sun path
- [Open-Meteo](https://open-meteo.com/) for weather and place search (no API key required)

## Getting started

Requires Node.js 20 or newer.

```bash
# Install dependencies
npm install

# Start the dev server at http://localhost:5173
npm run dev

# Type-check and build for production
npm run build

# Preview the production build
npm run preview

# Lint with oxlint
npm run lint
```

On Windows PowerShell, use `npm.cmd` if script execution is restricted.

## Deployment

The live site is served by GitHub Pages from the `gh-pages` branch. To publish an update, build with the repository's base path and push the output to that branch:

```powershell
$env:VITE_BASE = '/weatherly/'
npm run build
Remove-Item Env:VITE_BASE
```

Then publish the contents of `dist`. If you fork the project under a different repository name, set `VITE_BASE` to that name; local development and local builds keep using `/`.

## Data & privacy

| Purpose | Service | Notes |
| --- | --- | --- |
| Forecast and current conditions | `api.open-meteo.com` | Requested in metric units; converted on the device |
| Place autocomplete | `geocoding-api.open-meteo.com` | Results ranked by population so major cities lead |
| Browser geolocation | `navigator.geolocation` | Permission-based only; coordinates stay on the device |
| Reverse geocoding (coordinates → place name) | `api.bigdatacloud.net` | Free client-side endpoint; falls back to “Your area” if unavailable |
| Approximate location (network → city) | `ipwho.is` | Used only when precise location is unavailable or declined |

Weather is fetched **once per location** in Celsius and km/h; switching units never triggers another request. Forecasts are cached in memory for 10 minutes, so returning to a recently viewed city is instant. Preferences and the last selected location are stored in `localStorage` under the `weatherly.*` keys.

On a first visit, Weatherly asks for your location once and resolves it to a place name. If you allow it, that location is remembered and becomes your starting forecast on future visits. If precise access is unavailable or declined, it asks a lightweight IP lookup for your approximate city and labels that forecast “Approximate” instead of “Near you”. If both fail, the gentle Lisbon fallback stays in place. The location button in the search bar lets you retry at any time, and a city you choose through search is never overridden by geolocation.

No fake weather data is used anywhere: if the forecast can't be loaded, Weatherly shows an honest error or a clearly labelled stale forecast.

## Project structure

```
src/
  App.tsx                 Page composition, geolocation flow, notices, refresh status
  index.css               Design tokens, theme variables, illustration palette, motion
  components/
    Navbar.tsx            Brand, search, unit toggle, theme toggle
    LocationSearch.tsx    Accessible combobox with recent and suggested places
    CurrentWeatherCard.tsx  Hero card with temperature and illustration
    WeatherIllustration.tsx  Hand-drawn SVG set for every weather condition
    SunriseSunsetCard.tsx Daylight arc and sun progress
    HourlyForecast.tsx    24-hour scroller with arrow controls
    WeeklyForecast.tsx    7-day list with temperature range bars
    WeatherMetricCard.tsx Reusable metric tile with optional progress bar
    WeatherDetails.tsx    Six atmosphere metrics
    TemperatureUnitToggle.tsx / ThemeToggle.tsx
    LoadingSkeleton.tsx / ErrorState.tsx / Notice.tsx
    Footer.tsx / Brand.tsx
  hooks/
    useWeather.ts         Fetch lifecycle, cache, refresh, stale-data handling
    useTheme.ts           Light/dark theme with explicit persistence
    useUnits.ts           °C/°F preference
    useNow.ts             Shared clock for local time and relative updates
  lib/
    api.ts                Open-Meteo forecast, geocoding, reverse geocoding, network fallback
    weatherCodes.ts       WMO code mapping, headlines, illustrations
    format.ts             Timezone-safe dates, times, and daylight math
    units.ts              Unit conversions, wind direction, descriptions
    storage.ts / defaults.ts / cn.ts
  types/weather.ts        Shared domain types
```

## Design notes

- **Palette** — Forest Green `#183D32`, Sage `#78947A`, Khaki `#C7B994`, Cream `#F5F1E7`, with white cards and muted stone text. The dark theme keeps the same identity with deep evergreen surfaces and warm cream type.
- **Type** — Plus Jakarta Sans for display and numbers, Inter for interface text.
- **Motion** — small fades, gentle illustration drift, and animated theme transitions, all disabled under `prefers-reduced-motion: reduce`.
- **Illustrations** — every WMO weather group has a day and night variant where relevant, drawn with theme-aware CSS variables so they read well in both modes.

## Attribution

Weather data by [Open-Meteo](https://open-meteo.com/). Reverse geocoding by [BigDataCloud](https://www.bigdatacloud.com/).
