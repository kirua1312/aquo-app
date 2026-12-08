import { clamp } from './format'
import { SCENARIO_TARGETS, type Readings, type Scenario } from './water'

export const NOMINAL_TEMP = 26.4

const round = (n: number, d: number) => Math.round(n * 10 ** d) / 10 ** d

/** Mesures initiales pour un scénario. */
export function initialReadings(scenario: Scenario): Readings {
  const t = SCENARIO_TARGETS[scenario]
  return { battery: 81, ph: t.ph, chlorine: t.chlorine, temp: NOMINAL_TEMP, level: t.level }
}

/** Applique immédiatement un scénario : pH, chlore et niveau passent aux valeurs cibles. */
export function applyScenario(r: Readings, scenario: Scenario): Readings {
  const t = SCENARIO_TARGETS[scenario]
  return { ...r, ph: t.ph, chlorine: t.chlorine, level: t.level }
}

/**
 * Un pas de simulation (toutes les 4 s) : légère marche aléatoire qui reste
 * centrée sur les valeurs du scénario courant (jamais rappelée vers « Normal »).
 * `rand` renvoie un nombre dans [0, 1[ (injectable pour les tests).
 */
export function stepReadings(r: Readings, scenario: Scenario, running: boolean, rand: () => number = Math.random): Readings {
  const t = SCENARIO_TARGETS[scenario]
  const noise = (amp: number) => (rand() * 2 - 1) * amp
  return {
    battery: round(clamp(r.battery + (running ? -0.3 : 0.12), 5, 100), 1),
    ph: round(clamp(r.ph + (t.ph - r.ph) * 0.2 + noise(0.015), 6.6, 8.4), 2),
    chlorine: round(clamp(r.chlorine + (t.chlorine - r.chlorine) * 0.2 + noise(0.03), 0, 4), 2),
    temp: round(clamp(r.temp + (NOMINAL_TEMP - r.temp) * 0.1 + noise(0.04), 18, 32), 2),
    level: t.level,
  }
}
