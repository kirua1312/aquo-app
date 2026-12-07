import { useCallback, useEffect, useRef, useState } from 'react'
import { BRAND } from '../config/brand'

const key = (k: string) => `${BRAND.storagePrefix}${k}`

export function loadJSON<T>(k: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key(k))
    if (raw == null) return fallback
    const parsed = JSON.parse(raw) as unknown
    if (fallback !== null && typeof fallback === 'object' && !Array.isArray(fallback)) {
      if (parsed === null || typeof parsed !== 'object') return fallback
      return { ...fallback, ...(parsed as object) } as T
    }
    return parsed as T
  } catch {
    return fallback
  }
}

export function saveJSON<T>(k: string, value: T): void {
  try {
    window.localStorage.setItem(key(k), JSON.stringify(value))
  } catch {
    /* stockage indisponible (navigation privée, quota) : on ignore */
  }
}

/** État React persisté automatiquement dans localStorage. */
export function usePersistentState<T>(k: string, initial: T) {
  const [value, setValue] = useState<T>(() => loadJSON(k, initial))
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    saveJSON(k, value)
  }, [k, value])
  const reset = useCallback(() => setValue(initial), [initial])
  return [value, setValue, reset] as const
}
