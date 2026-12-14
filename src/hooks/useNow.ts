import { useEffect, useState } from 'react'

/** A low-frequency clock for local times, greetings and the daylight arc. */
export function useNow(intervalMs = 20_000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(timer)
  }, [intervalMs])

  return now
}
