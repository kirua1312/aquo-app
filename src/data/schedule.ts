export type CleanMode = 'floor' | 'walls' | 'waterline' | 'full'
export type PresetId = 'summer' | 'winter' | 'mornings' | 'custom'

export interface Schedule {
  autoStart: boolean
  preset: PresetId
  start: string
  end: string
  /** Lundi → dimanche */
  days: boolean[]
  cycleMinutes: number
  mode: CleanMode
}

export const DAY_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
export const DAY_NAMES = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']

export const CYCLE_OPTIONS = [60, 90, 120, 150, 180]

export const MODES: Array<{ id: CleanMode; label: string; hint: string }> = [
  { id: 'floor', label: 'Fond', hint: 'Sol du bassin' },
  { id: 'walls', label: 'Parois', hint: 'Murs et angles' },
  { id: 'waterline', label: "Ligne d'eau", hint: 'Dépôts en surface' },
  { id: 'full', label: 'Complet', hint: 'Fond, parois et ligne' },
]

export const PRESETS: Array<{ id: PresetId; label: string; values?: Omit<Schedule, 'autoStart' | 'preset'> }> = [
  {
    id: 'summer',
    label: 'Heures creuses été',
    values: { start: '22:00', end: '06:00', days: [true, true, true, true, true, true, true], cycleMinutes: 150, mode: 'full' },
  },
  {
    id: 'winter',
    label: 'Heures creuses hiver',
    values: { start: '23:00', end: '07:00', days: [true, false, true, false, false, true, false], cycleMinutes: 120, mode: 'floor' },
  },
  {
    id: 'mornings',
    label: 'Tous les matins',
    values: { start: '07:00', end: '09:00', days: [true, true, true, true, true, true, true], cycleMinutes: 90, mode: 'floor' },
  },
  { id: 'custom', label: 'Personnalisé' },
]

export const DEFAULT_SCHEDULE: Schedule = {
  autoStart: true,
  preset: 'summer',
  ...PRESETS[0].values!,
}
