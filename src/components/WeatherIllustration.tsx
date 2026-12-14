import { useId, type ReactNode } from 'react'
import { cn } from '../lib/cn'
import { getIllustrationVariant, getWeatherInfo } from '../lib/weatherCodes'

type IllustrationSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'

interface WeatherIllustrationProps {
  /** WMO weather code from Open-Meteo. */
  code: number
  isDay?: boolean
  size?: IllustrationSize
  /** Defaults to true for large illustrations and false for inline icons. */
  animated?: boolean
  /** Supply a label to expose the illustration to assistive technology. */
  label?: string
  className?: string
}

const SIZE_CLASSES: Record<IllustrationSize, string> = {
  xs: 'h-6 w-6',
  sm: 'h-8 w-8',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
  full: 'h-full w-full',
}

interface SunProps {
  cx: number
  cy: number
  r: number
  inner: number
  outer: number
  rays?: boolean
}

function Sun({ cx, cy, r, inner, outer, rays = true }: SunProps) {
  const rayLines = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * 45 * Math.PI) / 180
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    return {
      x1: cx + cos * inner,
      y1: cy + sin * inner,
      x2: cx + cos * outer,
      y2: cy + sin * outer,
    }
  })

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r + 14}
        className="illo-sun illo-sun-halo"
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      />
      {rays && (
        <g className="illo-rays" style={{ transformOrigin: `${cx}px ${cy}px` }}>
          {rayLines.map((line, index) => (
            <line
              key={index}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              className="illo-sun-rays"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          ))}
        </g>
      )}
      <circle cx={cx} cy={cy} r={r} className="illo-sun" />
    </g>
  )
}

interface CloudProps {
  x?: number
  y?: number
  tone?: 'solid' | 'soft'
  motion?: 'front' | 'back' | 'none'
}

function Cloud({ x = 0, y = 0, tone = 'solid', motion = 'none' }: CloudProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className={cn(
          tone === 'solid' ? 'illo-cloud' : 'illo-cloud-soft',
          motion === 'front' && 'illo-cloud-front',
          motion === 'back' && 'illo-cloud-back',
        )}
      >
        <circle cx="36" cy="54" r="12" />
        <circle cx="50" cy="45" r="16.5" />
        <circle cx="65" cy="54" r="11" />
        <rect x="24" y="54" width="52" height="13" rx="6.5" />
      </g>
    </g>
  )
}

function Moon({ maskId, x = 0, y = 0 }: { maskId: string; x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="14" y="10" width="68" height="68">
          <rect x="14" y="10" width="68" height="68" fill="white" />
          <circle cx="61" cy="35" r="15.5" fill="black" />
        </mask>
      </defs>
      <circle cx="47" cy="44" r="36" className="illo-moon illo-moon-halo" />
      <circle cx="47" cy="44" r="19" className="illo-moon" mask={`url(#${maskId})`} />
    </g>
  )
}

const STAR_SHAPE =
  'M0 -3.2 L0.85 -0.85 L3.2 0 L0.85 0.85 L0 3.2 L-0.85 0.85 L-3.2 0 L-0.85 -0.85 Z'

function Stars({ points }: { points: Array<[number, number, number?]> }) {
  return (
    <g className="illo-star">
      {points.map(([x, y, scale = 1], index) => (
        <path
          key={index}
          d={STAR_SHAPE}
          transform={`translate(${x} ${y}) scale(${scale})`}
          opacity={index % 2 === 0 ? 0.9 : 0.6}
        />
      ))}
    </g>
  )
}

const SNOW_FLAKES: Array<[number, number]> = [
  [35, 73],
  [47, 79],
  [59, 72],
  [68, 80],
]

function SnowFlakes() {
  return (
    <g className="illo-flakes">
      {SNOW_FLAKES.map(([x, y], index) => (
        <path
          key={index}
          d={STAR_SHAPE}
          transform={`translate(${x} ${y}) scale(1.15)`}
          className="illo-flake"
        />
      ))}
    </g>
  )
}

function RainDrops({
  xs,
  length = 8,
  y = 68,
  width = 3.2,
}: {
  xs: number[]
  length?: number
  y?: number
  width?: number
}) {
  return (
    <g className="illo-drops">
      {xs.map((x, index) => (
        <line
          key={index}
          x1={x}
          y1={y}
          x2={x - 1}
          y2={y + length}
          className="illo-rain"
          strokeWidth={width}
          strokeLinecap="round"
        />
      ))}
    </g>
  )
}

export function WeatherIllustration({
  code,
  isDay = true,
  size = 'md',
  animated,
  label,
  className,
}: WeatherIllustrationProps) {
  const maskId = `moon-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const info = getWeatherInfo(code)
  const variant = getIllustrationVariant(info.kind, isDay)
  const shouldAnimate = animated ?? (size === 'lg' || size === 'xl' || size === 'full')

  let art: ReactNode

  switch (variant) {
    case 'clear-day':
      art = <Sun cx={50} cy={48} r={17} inner={24} outer={29.5} />
      break

    case 'clear-night':
      art = (
        <>
          <Stars
            points={[
              [74, 24, 1],
              [82, 42, 0.7],
              [25, 22, 0.8],
              [20, 54, 0.65],
              [68, 66, 0.55],
            ]}
          />
          <Moon maskId={maskId} x={2} y={2} />
        </>
      )
      break

    case 'partly-day':
      art = (
        <>
          <Sun cx={35} cy={34} r={11.5} inner={17.5} outer={22} />
          <Cloud x={4} y={10} motion="front" />
        </>
      )
      break

    case 'partly-night':
      art = (
        <>
          <Stars
            points={[
              [74, 20, 0.95],
              [84, 34, 0.65],
              [62, 12, 0.6],
              [22, 20, 0.65],
            ]}
          />
          <Moon maskId={maskId} x={-13} y={-10} />
          <Cloud x={4} y={11} motion="front" />
        </>
      )
      break

    case 'cloudy':
      art = (
        <>
          <Cloud x={11} y={-9} tone="soft" motion="back" />
          <Cloud x={-5} y={9} motion="front" />
        </>
      )
      break

    case 'fog':
      art = (
        <>
          <Cloud x={0} y={-8} motion="front" />
          <g className="illo-cloud-front">
            <line x1="24" y1="70" x2="70" y2="70" className="illo-mist" strokeWidth="3.2" strokeLinecap="round" opacity="0.9" />
            <line x1="31" y1="77" x2="76" y2="77" className="illo-mist" strokeWidth="3.2" strokeLinecap="round" opacity="0.65" />
            <line x1="22" y1="84" x2="62" y2="84" className="illo-mist" strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
          </g>
        </>
      )
      break

    case 'drizzle':
      art = (
        <>
          <Cloud x={0} y={-7} motion="front" />
          <RainDrops xs={[35, 45, 55, 65]} y={69} length={4} width={3} />
        </>
      )
      break

    case 'rain':
      art = (
        <>
          <Cloud x={0} y={-7} motion="front" />
          <RainDrops xs={[38, 50, 62]} y={68} length={8} />
        </>
      )
      break

    case 'showers-day':
      art = (
        <>
          <Sun cx={31} cy={31} r={10.5} inner={15.5} outer={20} />
          <Cloud x={4} y={-4} motion="front" />
          <RainDrops xs={[42, 54, 66]} y={70} length={7} />
        </>
      )
      break

    case 'showers-night':
      art = (
        <>
          <Stars
            points={[
              [74, 20, 0.9],
              [84, 36, 0.65],
              [64, 14, 0.6],
            ]}
          />
          <Moon maskId={maskId} x={-15} y={-12} />
          <Cloud x={4} y={-4} motion="front" />
          <RainDrops xs={[42, 54, 66]} y={70} length={7} />
        </>
      )
      break

    case 'snow':
      art = (
        <>
          <Cloud x={0} y={-7} motion="front" />
          <SnowFlakes />
        </>
      )
      break

    case 'thunder':
      art = (
        <>
          <Cloud x={0} y={-9} motion="front" />
          <g className="illo-float">
            <path
              d="M52 63 L42 79 Q41.2 81 43.2 81 H49.5 L45.8 91.5 Q45.2 93.5 47.1 92 L60.8 75.2 Q62 73.6 60 73.6 H53.6 L57.2 64.8 Q57.9 63.2 56.1 63.2 Z"
              className="illo-bolt"
            />
          </g>
        </>
      )
      break
  }

  return (
    <svg
      viewBox="0 0 96 96"
      className={cn('illo shrink-0 overflow-visible', SIZE_CLASSES[size], className)}
      data-animated={shouldAnimate ? 'true' : 'false'}
      role={label ? 'img' : 'presentation'}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {art}
    </svg>
  )
}
