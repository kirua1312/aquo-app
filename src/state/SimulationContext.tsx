import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { clamp } from '../lib/format'
import { usePersistentState } from '../lib/storage'
import { SCENARIO_TARGETS, type Readings, type Scenario } from '../lib/water'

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

const noise = (amp: number) => (Math.random() * 2 - 1) * amp
const round = (n: number, d: number) => Math.round(n * 10 ** d) / 10 ** d

function initialReadings(s: Scenario): Readings {
  const t = SCENARIO_TARGETS[s]
  return { battery: 81, ph: t.ph, chlorine: t.chlorine, temp: 26.4, level: t.level }
}

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenarioState] = usePersistentState<Scenario>('scenario', 'normal')
  const [readings, setReadings] = useState<Readings>(() => initialReadings(scenario))
  const [running, setRunning] = useState(false)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [lastMeasureAt, setLastMeasureAt] = useState(() => Date.now() - 3 * 60 * 1000 - 20 * 1000)
  const scenarioRef = useRef(scenario)
  const runningRef = useRef(running)
  useEffect(() => {
    scenarioRef.current = scenario
    runningRef.current = running
  }, [scenario, running])

  // Micro-variations réalistes toutes les 4 s.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden) return
      const target = SCENARIO_TARGETS[scenarioRef.current]
      setReadings((r) => ({
        battery: round(clamp(r.battery + (runningRef.current ? -0.3 : 0.12), 5, 100), 1),
        ph: round(clamp(r.ph + (target.ph - r.ph) * 0.2 + noise(0.015), 6.6, 8.4), 2),
        chlorine: round(clamp(r.chlorine + (target.chlorine - r.chlorine) * 0.2 + noise(0.03), 0, 4), 2),
        temp: round(clamp(r.temp + (26.4 - r.temp) * 0.1 + noise(0.04), 18, 32), 2),
        level: target.level,
      }))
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
      setScenarioState(s)
      const t = SCENARIO_TARGETS[s]
      setReadings((r) => ({ ...r, ph: t.ph, chlorine: t.chlorine, level: t.level }))
      const ts = Date.now()
      setLastMeasureAt(ts)
      setNow(ts)
    },
    [setScenarioState],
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
