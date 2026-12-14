import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import {
  Clock,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
  SearchX,
  WifiOff,
  X,
} from 'lucide-react'
import type { Place } from '../types/weather'
import { ApiError, searchPlaces } from '../lib/api'
import { cn } from '../lib/cn'

interface LocationSearchProps {
  recentPlaces: Place[]
  isLocating: boolean
  onSelect: (place: Place) => void
  onUseLocation: () => void
}

interface SearchOption {
  place: Place
  recent: boolean
}

interface RemoteSearch {
  key: string
  places: Place[]
  loading: boolean
  error: string | null
}

const SEARCH_DELAY = 280
const EMPTY_SEARCH: RemoteSearch = { key: '', places: [], loading: false, error: null }
const EMPTY_PLACES: Place[] = []
const searchCache = new Map<string, Place[]>()

function rememberSearch(key: string, places: Place[]): void {
  if (searchCache.size > 40) searchCache.clear()
  searchCache.set(key, places)
}

function placeRegion(place: Place): string {
  const parts = [place.admin1 && place.admin1 !== place.name ? place.admin1 : undefined, place.country]
  return parts.filter(Boolean).join(', ')
}

export function LocationSearch({
  recentPlaces,
  isLocating,
  onSelect,
  onUseLocation,
}: LocationSearchProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [remote, setRemote] = useState<RemoteSearch>(EMPTY_SEARCH)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [retry, setRetry] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listboxId = useId()

  const trimmed = query.trim()
  const searching = trimmed.length >= 2
  const searchKey = trimmed.toLowerCase()
  const cached = searching ? searchCache.get(searchKey) : undefined
  const current = searching && !cached && remote.key === searchKey ? remote : null

  // Results are derived from the cache plus the latest completed lookup, so a
  // new query never flashes results that belong to the previous one.
  const results = !searching ? EMPTY_PLACES : (cached ?? current?.places ?? EMPTY_PLACES)
  const loading = searching && !cached && (current ? current.loading : true)
  const error = current?.error ?? null

  const options: SearchOption[] = searching
    ? results.map((place) => ({ place, recent: false }))
    : recentPlaces.map((place) => ({ place, recent: true }))

  // Debounced autocomplete with in-memory caching so repeated queries stay instant.
  useEffect(() => {
    if (!searching) return

    const key = trimmed.toLowerCase()
    if (searchCache.has(key)) return

    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setRemote({ key, places: [], loading: true, error: null })
      searchPlaces(trimmed, controller.signal)
        .then((places) => {
          if (controller.signal.aborted) return
          rememberSearch(key, places)
          setActiveIndex(-1)
          setRemote({ key, places, loading: false, error: null })
        })
        .catch((caught: unknown) => {
          if (controller.signal.aborted) return
          if (caught instanceof DOMException && caught.name === 'AbortError') return
          setRemote({
            key,
            places: [],
            loading: false,
            error:
              caught instanceof ApiError && caught.message === 'offline'
                ? 'Search needs an internet connection.'
                : 'Place search is unavailable right now.',
          })
        })
    }, SEARCH_DELAY)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [trimmed, searching, retry])

  // Press "/" anywhere to jump into the search field.
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      event.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const showDropdown = open && (searching || options.length > 0)
  const activeOptionId =
    showDropdown && activeIndex >= 0 && activeIndex < options.length
      ? `${listboxId}-option-${activeIndex}`
      : undefined

  const close = () => {
    setOpen(false)
    setActiveIndex(-1)
  }

  const reset = () => {
    setQuery('')
    close()
  }

  const choose = (place: Place) => {
    onSelect(place)
    reset()
    inputRef.current?.blur()
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open) setOpen(true)
      if (options.length > 0) {
        setActiveIndex((current) => (current + 1) % options.length)
      }
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) setOpen(true)
      if (options.length > 0) {
        setActiveIndex((current) => (current <= 0 ? options.length - 1 : current - 1))
      }
      return
    }

    if (event.key === 'Enter') {
      if (open && options.length > 0) {
        event.preventDefault()
        choose(options[activeIndex >= 0 && activeIndex < options.length ? activeIndex : 0].place)
      }
      return
    }

    if (event.key === 'Escape') {
      if (open) {
        event.preventDefault()
        close()
      } else if (query) {
        event.preventDefault()
        setQuery('')
        setActiveIndex(-1)
      }
      return
    }

    if (event.key === 'Tab') {
      close()
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          close()
        }
      }}
    >
      <div
        className={cn(
          'flex h-11 items-center gap-2 rounded-full border bg-surface pl-4 pr-1.5 transition-[border-color,box-shadow] duration-200',
          open
            ? 'border-sage/70 shadow-[0_0_0_4px_rgb(var(--sage)/0.14)]'
            : 'border-line hover:border-sage/50',
        )}
      >
        <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.9} aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(-1)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search a city or town…"
          role="combobox"
          aria-label="Search for a location"
          aria-expanded={showDropdown}
          aria-controls={showDropdown ? listboxId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          className="h-full min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
        />

        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setActiveIndex(-1)
              inputRef.current?.focus()
            }}
            className="focus-ring inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-sunken hover:text-ink"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="mr-1 hidden h-6 min-w-6 items-center justify-center rounded-md border border-line bg-sunken px-1.5 font-sans text-[11px] font-medium text-muted lg:inline-flex"
          >
            /
          </kbd>
        )}

        <button
          type="button"
          onClick={onUseLocation}
          disabled={isLocating}
          className="focus-ring inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-opacity duration-200 hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
          aria-label="Use my current location"
          title="Use my current location"
        >
          {isLocating ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.9} aria-hidden="true" />
          ) : (
            <LocateFixed className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
          )}
        </button>
      </div>

      {showDropdown && (
        <div
          onMouseDown={(event) => event.preventDefault()}
          className="animate-pop-in absolute inset-x-0 top-[calc(100%+8px)] z-50 rounded-3xl border border-line bg-surface p-1.5 shadow-pop"
        >
          <div className="max-h-[min(360px,60vh)] overflow-y-auto overscroll-contain">
            {!searching && (
              <>
                <p className="flex items-center gap-1.5 px-3 pb-1.5 pt-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                  <Clock className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                  Recent searches
                </p>
                <ul id={listboxId} role="listbox" aria-label="Recent searches">
                  {options.map((option, index) => (
                    <OptionRow
                      key={option.place.id}
                      id={`${listboxId}-option-${index}`}
                      option={option}
                      active={index === activeIndex}
                      onHover={() => setActiveIndex(index)}
                      onChoose={() => choose(option.place)}
                    />
                  ))}
                </ul>
              </>
            )}

            {searching && loading && (
              <div role="status" aria-live="polite" className="px-3 py-2">
                <span className="sr-only">Searching for places…</span>
                {[0, 1, 2].map((row) => (
                  <div key={row} className="flex items-center gap-3 py-2.5">
                    <span className="skeleton h-8 w-8 rounded-full" />
                    <span className="flex-1">
                      <span className="skeleton block h-3 w-2/5 rounded-full" />
                      <span className="skeleton mt-2 block h-2.5 w-3/5 rounded-full" />
                    </span>
                  </div>
                ))}
              </div>
            )}

            {searching && !loading && error && (
              <div className="flex items-start gap-3 px-3 py-4" role="alert">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sunken text-muted">
                  <WifiOff className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <p className="text-[13px] font-medium text-ink">{error}</p>
                  <button
                    type="button"
                    onClick={() => setRetry((value) => value + 1)}
                    className="focus-ring mt-1 rounded-md text-[12px] font-semibold text-sage underline-offset-4 hover:underline"
                  >
                    Try again
                  </button>
                </div>
              </div>
            )}

            {searching && !loading && !error && options.length === 0 && (
              <div className="flex flex-col items-center px-4 py-7 text-center" role="status">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sunken text-muted">
                  <SearchX className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <p className="mt-3 text-[13px] font-medium text-ink">
                  No places match “{trimmed}”
                </p>
                <p className="mt-1 text-[12px] text-muted">
                  Check the spelling or try a nearby town or city.
                </p>
              </div>
            )}

            {searching && !loading && !error && options.length > 0 && (
              <>
                <p className="px-3 pb-1.5 pt-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Places
                </p>
                <ul id={listboxId} role="listbox" aria-label="Place suggestions">
                  {options.map((option, index) => (
                    <OptionRow
                      key={option.place.id}
                      id={`${listboxId}-option-${index}`}
                      option={option}
                      active={index === activeIndex}
                      onHover={() => setActiveIndex(index)}
                      onChoose={() => choose(option.place)}
                    />
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="mt-1 flex items-center justify-between border-t border-line/80 px-3 py-2 text-[10.5px] text-muted">
            <span className="hidden sm:inline">↑↓ to browse · Enter to select</span>
            <span className="sm:hidden">Tap a place to see its forecast</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
              Worldwide
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

interface OptionRowProps {
  id: string
  option: SearchOption
  active: boolean
  onHover: () => void
  onChoose: () => void
}

function OptionRow({ id, option, active, onHover, onChoose }: OptionRowProps) {
  const region = placeRegion(option.place)
  const Icon = option.recent ? Clock : MapPin

  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      onMouseEnter={onHover}
      onClick={onChoose}
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-150',
        active ? 'bg-sunken' : 'hover:bg-sunken/60',
      )}
    >
      <span
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-canvas transition-colors',
          active ? 'text-sage' : 'text-muted',
        )}
      >
        <Icon className="h-[15px] w-[15px]" strokeWidth={1.9} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] font-medium text-ink">
          {option.place.name}
        </span>
        {region && <span className="mt-0.5 block truncate text-[11.5px] text-muted">{region}</span>}
      </span>
    </li>
  )
}
