export type WaterLevel = 'optimal' | 'low' | 'high'
export type Scenario = 'normal' | 'ph-high' | 'chlorine-low' | 'level-low'

export interface Readings {
  battery: number
  ph: number
  chlorine: number
  temp: number
  level: WaterLevel
}

export const PH = { min: 6.6, max: 8.4, idealMin: 7.2, idealMax: 7.6, swimMin: 7.0, swimMax: 7.8 }
export const CHLORINE = { min: 0, max: 4, idealMin: 1, idealMax: 3 }

export const LEVEL_LABEL: Record<WaterLevel, string> = {
  optimal: 'Optimal',
  low: 'Bas',
  high: 'Trop haut',
}

export const SCENARIOS: Array<{ id: Scenario; label: string; hint: string }> = [
  { id: 'normal', label: 'Normal', hint: 'Eau équilibrée' },
  { id: 'ph-high', label: 'pH élevé', hint: 'pH ≈ 8,1' },
  { id: 'chlorine-low', label: 'Chlore bas', hint: 'Chlore ≈ 0,5 mg/L' },
  { id: 'level-low', label: 'Niveau bas', hint: "Niveau d'eau sous le skimmer" },
]

export const SCENARIO_TARGETS: Record<Scenario, { ph: number; chlorine: number; level: WaterLevel }> = {
  normal: { ph: 7.38, chlorine: 1.8, level: 'optimal' },
  'ph-high': { ph: 8.1, chlorine: 1.7, level: 'optimal' },
  'chlorine-low': { ph: 7.42, chlorine: 0.5, level: 'optimal' },
  'level-low': { ph: 7.36, chlorine: 1.9, level: 'low' },
}

export interface WaterVerdict {
  ok: boolean
  reasons: string[]
}

/** Baignade OK si pH ∈ [7,0 ; 7,8], chlore ∈ [1 ; 3] et niveau optimal. */
export function evaluateWater(r: Pick<Readings, 'ph' | 'chlorine' | 'level'>): WaterVerdict {
  const reasons: string[] = []
  if (r.ph < PH.swimMin) reasons.push('pH trop bas')
  if (r.ph > PH.swimMax) reasons.push('pH trop élevé')
  if (r.chlorine < CHLORINE.idealMin) reasons.push('Chlore insuffisant')
  if (r.chlorine > CHLORINE.idealMax) reasons.push('Chlore trop élevé')
  if (r.level === 'low') reasons.push("Niveau d'eau trop bas")
  if (r.level === 'high') reasons.push("Niveau d'eau trop haut")
  return { ok: reasons.length === 0, reasons }
}

/** Autonomie estimée : 100 % ≈ 2 h 40. */
export const autonomyMinutes = (battery: number) => Math.round(battery * 1.6)
