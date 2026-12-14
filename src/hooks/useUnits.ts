import { useCallback, useEffect, useState } from 'react'
import type { TempUnit } from '../types/weather'
import { loadUnit, preferredUnit, saveUnit } from '../lib/storage'

export function useUnits() {
  const [unit, setUnitState] = useState<TempUnit>(() => loadUnit() ?? preferredUnit())

  useEffect(() => {
    saveUnit(unit)
  }, [unit])

  const setUnit = useCallback((next: TempUnit) => setUnitState(next), [])

  const toggleUnit = useCallback(
    () => setUnitState((current) => (current === 'c' ? 'f' : 'c')),
    [],
  )

  return { unit, setUnit, toggleUnit }
}
