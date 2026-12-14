import { Moon, Sun } from 'lucide-react'
import type { Theme } from '../types/weather'
import { cn } from '../lib/cn'

interface ThemeToggleProps {
  theme: Theme
  onToggle: () => void
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      onClick={onToggle}
      className="focus-ring group relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors duration-200 hover:bg-sunken"
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
    >
      <span className="relative block h-[18px] w-[18px]">
        <Sun
          className={cn(
            'absolute inset-0 h-[18px] w-[18px] transition-all duration-300 ease-out',
            theme === 'dark'
              ? '-rotate-90 scale-50 opacity-0'
              : 'rotate-0 scale-100 opacity-100',
          )}
          strokeWidth={1.8}
        />
        <Moon
          className={cn(
            'absolute inset-0 h-[18px] w-[18px] transition-all duration-300 ease-out',
            theme === 'dark'
              ? 'rotate-0 scale-100 opacity-100'
              : 'rotate-90 scale-50 opacity-0',
          )}
          strokeWidth={1.8}
        />
      </span>
    </button>
  )
}
