import { DAY_NAMES, type Schedule } from '../data/schedule'

/** Index lundi = 0 … dimanche = 6 */
const mondayIndex = (d: Date) => (d.getDay() + 6) % 7

export function nextRun(s: Schedule, now = new Date()): Date | null {
  if (!s.autoStart || !s.days.some(Boolean)) return null
  const [h, m] = s.start.split(':').map(Number)
  for (let i = 0; i <= 7; i++) {
    const d = new Date(now)
    d.setDate(now.getDate() + i)
    d.setHours(h, m, 0, 0)
    if (d > now && s.days[mondayIndex(d)]) return d
  }
  return null
}

export function describeNextRun(d: Date | null, now = new Date()): string {
  if (!d) return 'Démarrage automatique désactivé'
  const hhmm = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diffDays = Math.round((startOf(d) - startOf(now)) / 86400000)
  if (diffDays === 0) {
    if (d.getHours() >= 18) return `ce soir à ${hhmm}`
    if (d.getHours() < 12) return `ce matin à ${hhmm}`
    return `aujourd'hui à ${hhmm}`
  }
  if (diffDays === 1) return `demain à ${hhmm}`
  return `${DAY_NAMES[mondayIndex(d)]} à ${hhmm}`
}
