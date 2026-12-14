import { useCallback, useEffect, useRef, useState } from 'react'
import type { Theme } from '../types/weather'
import { loadTheme, saveTheme } from '../lib/storage'

const THEME_COLORS: Record<Theme, string> = {
  light: '#F5F1E7',
  dark: '#0A1813',
}

function initialTheme(): Theme {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark'
  }
  return loadTheme() ?? 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initialTheme)
  const transitionTimer = useRef<number | null>(null)
  const chosenByVisitor = useRef(false)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLORS[theme])
    // Only store an explicit choice; otherwise the OS preference stays live.
    if (chosenByVisitor.current) saveTheme(theme)
  }, [theme])

  useEffect(
    () => () => {
      if (transitionTimer.current) window.clearTimeout(transitionTimer.current)
    },
    [],
  )

  const toggleTheme = useCallback(() => {
    chosenByVisitor.current = true
    const root = document.documentElement
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('theme-changing')
      if (transitionTimer.current) window.clearTimeout(transitionTimer.current)
      transitionTimer.current = window.setTimeout(() => {
        root.classList.remove('theme-changing')
      }, 380)
    }
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  return { theme, setTheme, toggleTheme }
}
