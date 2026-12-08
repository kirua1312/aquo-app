import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { applyScenario, initialReadings, stepReadings } from '../lib/simulation'
import { usePersistentState } from '../lib/storage'
import type { Readings, Scenario } from '../lib/water'

const TICK_MS = 4000
const FULL_MEASURE_MS = 3 * 60 * 1000
const ZONES = ['fond du bassin', 'parois', "ligne d'eau", 'fond du bassin'] as const

interface SimulationValue {
  readings: Readings
  running: boolean
  zone: string
  startedAt: number | null
  lastMeasureAt: number
  now: number
  scenario: Scenario
  setScenario: (s: Scenario) => void
  start: () => void
  stop: () => void
}

const Ctx = createContext<SimulationValue | null>(null)

export function useSimulation() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSimulation hors de SimulationProvider')
  return v
}

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [savedScenario, saveScenario] = usePersistentState<Scenario>('scenario', 'normal')
  // Source de vérité unique : scénario + mesures dans le même état (mise à jour atomique).
  const [sim, setSim] = useState<{ scenario: Scenario; readings: Readings }>(() => ({
    scenario: savedScenario,
    readings: initialReadings(savedScenario),
  }))
  const { scenario, readings } = sim
  const [running, setRunning] = useState(false)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [lastMeasureAt, setLastMeasureAt] = useState(() => Date.now() - 3 * 60 * 1000 - 20 * 1000)
  const runningRef = useRef(running)
  useEffect(() => {
    runningRef.current = running
  }, [running])

  // Micro-variations réalistes toutes les 4 s.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden) return
      const isRunning = runningRef.current
      setSim((s) => ({ ...s, readings: stepReadings(s.readings, s.scenario, isRunning) }))
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [])

  // Horloge (pour « il y a X min ») et analyse complète toutes les 3 min.
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      setLastMeasureAt((last) => (t - last >= FULL_MEASURE_MS ? t : last))
    }, 15000)
    return () => window.clearInterval(id)
  }, [])

  const setScenario = useCallback(
    (s: Scenario) => {
      setSim((prev) => ({ scenario: s, readings: applyScenario(prev.readings, s) }))
      saveScenario(s)
      const ts = Date.now()
      setLastMeasureAt(ts)
      setNow(ts)
    },
    [saveScenario],
  )

  const start = useCallback(() => {
    const t = Date.now()
    setRunning(true)
    setStartedAt(t)
    setNow(t)
  }, [])
  const stop = useCallback(() => {
    setRunning(false)
    setStartedAt(null)
  }, [])

  const zone = useMemo(() => {
    if (!startedAt) return ZONES[0]
    const idx = Math.max(0, Math.floor((now - startedAt) / 45000)) % ZONES.length
    return ZONES[idx]
  }, [now, startedAt])

  const value = useMemo<SimulationValue>(
    () => ({ readings, running, zone, startedAt, lastMeasureAt, now, scenario, setScenario, start, stop }),
    [readings, running, zone, startedAt, lastMeasureAt, now, scenario, setScenario, start, stop],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
