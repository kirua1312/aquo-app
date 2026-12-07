import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { startSiren, stopSiren } from '../lib/siren'
import { usePersistentState } from '../lib/storage'

export const DEMO_CODE = '0000'

interface AlarmValue {
  armed: boolean
  armedAt: number | null
  intrusionAt: number | null
  arm: () => void
  /** Renvoie false si le code est faux. */
  disarm: (code: string) => boolean
  /** À appeler directement depuis un clic (lance la sirène). */
  simulateIntrusion: () => void
  muteSiren: () => void
}

const Ctx = createContext<AlarmValue | null>(null)

export function useAlarm() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAlarm hors de AlarmProvider')
  return v
}

export function AlarmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = usePersistentState<{ armed: boolean; armedAt: number | null }>('alarm', {
    armed: false,
    armedAt: null,
  })
  const [intrusionAt, setIntrusionAt] = useState<number | null>(null)

  // Coupe la sirène si l'app passe en arrière-plan ou si la page est quittée.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') stopSiren()
    }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', stopSiren)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', stopSiren)
      stopSiren()
    }
  }, [])

  const arm = useCallback(() => setState({ armed: true, armedAt: Date.now() }), [setState])

  const disarm = useCallback(
    (code: string) => {
      if (code !== DEMO_CODE) return false
      stopSiren()
      setIntrusionAt(null)
      setState({ armed: false, armedAt: null })
      return true
    },
    [setState],
  )

  const simulateIntrusion = useCallback(() => {
    startSiren()
    setIntrusionAt(Date.now())
  }, [])

  const value = useMemo<AlarmValue>(
    () => ({ armed: state.armed, armedAt: state.armedAt, intrusionAt, arm, disarm, simulateIntrusion, muteSiren: stopSiren }),
    [state, intrusionAt, arm, disarm, simulateIntrusion],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
