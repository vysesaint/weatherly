import { ArrowUpRight } from 'lucide-react'
import { BrandMark } from './Brand'

const CURRENT_YEAR = new Date().getFullYear()

interface FooterProps {
  timezone?: string
  timezoneAbbreviation?: string
}

export function Footer({ timezone, timezoneAbbreviation }: FooterProps) {
  const readableZone = timezone?.replace(/_/g, ' ')
  const zoneLabel = readableZone
    ? timezoneAbbreviation
      ? `${readableZone} (${timezoneAbbreviation})`
      : readableZone
    : undefined

  return (
    <footer className="mt-12 border-t border-line/80 sm:mt-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-3">
          <BrandMark className="h-8 w-8 rounded-[10px]" />
          <div>
            <p className="font-display text-[14px] font-semibold tracking-[-0.01em] text-ink">
              Weatherly
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
              A calmer way to check the sky.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 text-[11.5px] text-muted sm:items-end">
          <p>
            Weather data by{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer noopener"
              className="focus-ring inline-flex items-center gap-0.5 rounded font-medium text-body underline decoration-line decoration-1 underline-offset-4 transition-colors hover:text-ink"
            >
              Open-Meteo
              <ArrowUpRight className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
            </a>
          </p>
          {zoneLabel && <p>Times shown in {zoneLabel}</p>}
          <p>© {CURRENT_YEAR} Weatherly</p>
        </div>
      </div>
    </footer>
  )
}
