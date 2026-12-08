import { describe, expect, it } from 'vitest'
import { applyScenario, initialReadings, stepReadings } from '../simulation'
import { CHLORINE, evaluateWater, PH, type Scenario } from '../water'

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
function seeded(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const run = (scenario: Scenario, ticks: number, seed = 1) => {
  const rand = seeded(seed)
  let r = applyScenario(initialReadings('normal'), scenario)
  const history = [r]
  for (let i = 0; i < ticks; i++) {
    r = stepReadings(r, scenario, false, rand)
    history.push(r)
  }
  return history
}

describe('scénarios démo → mesures → état de baignade', () => {
  it('Normal : valeurs nominales, baignade autorisée', () => {
    const r = applyScenario(initialReadings('ph-high'), 'normal')
    expect(r.ph).toBeGreaterThanOrEqual(PH.idealMin)
    expect(r.ph).toBeLessThanOrEqual(PH.idealMax)
    expect(r.chlorine).toBeGreaterThanOrEqual(CHLORINE.idealMin)
    expect(r.level).toBe('optimal')
    expect(evaluateWater(r)).toEqual({ ok: true, reasons: [] })
  })

  it('pH élevé : pH ≈ 8,1 immédiatement → pH trop élevé', () => {
    const r = applyScenario(initialReadings('normal'), 'ph-high')
    expect(r.ph).toBeCloseTo(8.1, 1)
    expect(evaluateWater(r)).toEqual({ ok: false, reasons: ['pH trop élevé'] })
  })

  it('Chlore bas : ≈ 0,4 mg/L immédiatement → chlore insuffisant', () => {
    const r = applyScenario(initialReadings('normal'), 'chlorine-low')
    expect(r.chlorine).toBeCloseTo(0.4, 1)
    expect(evaluateWater(r)).toEqual({ ok: false, reasons: ['Chlore insuffisant'] })
  })

  it("Niveau bas : niveau « Bas » immédiatement → niveau d'eau trop bas", () => {
    const r = applyScenario(initialReadings('normal'), 'level-low')
    expect(r.level).toBe('low')
    expect(evaluateWater(r)).toEqual({ ok: false, reasons: ["Niveau d'eau trop bas"] })
  })

  it.each<Scenario>(['ph-high', 'chlorine-low', 'level-low'])(
    'la simulation varie autour des valeurs du scénario %s sans revenir à Normal (100 ticks)',
    (scenario) => {
      const history = run(scenario, 100)
      for (const r of history) expect(evaluateWater(r).ok).toBe(false)
      const last = history.at(-1)!
      const first = history[0]
      expect(Math.abs(last.ph - first.ph)).toBeLessThan(0.1)
      expect(Math.abs(last.chlorine - first.chlorine)).toBeLessThan(0.15)
      // Les valeurs bougent légèrement (simulation vivante).
      expect(new Set(history.map((r) => r.ph)).size).toBeGreaterThan(1)
    },
  )

  it('retour à Normal : baignade autorisée et stable', () => {
    const rand = seeded(7)
    let r = applyScenario(applyScenario(initialReadings('normal'), 'ph-high'), 'normal')
    for (let i = 0; i < 100; i++) {
      r = stepReadings(r, 'normal', true, rand)
      expect(evaluateWater(r).ok).toBe(true)
    }
  })
})
