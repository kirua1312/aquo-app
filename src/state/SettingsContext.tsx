import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { PlanId } from '../data/profile'
import { usePersistentState } from '../lib/storage'

export interface Settings {
  unit: 'C' | 'F'
  notifyWater: boolean
  notifyCycle: boolean
  notifyAlarm: boolean
  plan: PlanId
}

const DEFAULTS: Settings = { unit: 'C', notifyWater: true, notifyCycle: true, notifyAlarm: true, plan: 'care' }

const Ctx = createContext<{ settings: Settings; update: (p: Partial<Settings>) => void } | null>(null)

export function useSettings() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSettings hors de SettingsProvider')
  return v
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = usePersistentState<Settings>('settings', DEFAULTS)
  const value = useMemo(() => ({ settings, update: (p: Partial<Settings>) => setSettings((s) => ({ ...s, ...p })) }), [settings, setSettings])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
