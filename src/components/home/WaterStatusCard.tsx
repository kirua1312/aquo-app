import { ShieldAlert, ShieldCheck } from 'lucide-react'
import { fmtAgo } from '../../lib/format'
import { useLongPress } from '../../lib/useLongPress'
import { evaluateWater } from '../../lib/water'
import { useSimulation } from '../../state/SimulationContext'

/** Grande carte « État de l'eau ». Appui long (800 ms) : ouvre le sélecteur de scénario démo. */
export function WaterStatusCard({ onSecretLongPress }: { onSecretLongPress: () => void }) {
  const { readings, lastMeasureAt, now } = useSimulation()
  const verdict = evaluateWater(readings)
  const press = useLongPress(onSecretLongPress, 800)

  return (
    <section
      {...press}
      aria-live="polite"
      className="no-callout relative mt-6 overflow-hidden rounded-[28px] p-5 text-left transition-[background] duration-700"
      style={{
        background: verdict.ok
          ? 'linear-gradient(135deg, #5cd6f0 0%, #27bfe0 55%, #129cbd 100%)'
          : 'linear-gradient(135deg, #ffb340 0%, #ff7a2f 55%, #e5302a 100%)',
        color: verdict.ok ? '#032b36' : '#2b0a03',
      }}
    >
      <div aria-hidden className="pointer-events-none absolute -top-16 -right-10 h-48 w-48 rounded-full bg-white/25 blur-2xl" />
      <p className="text-[13px] font-semibold tracking-[0.08em] uppercase opacity-70">État de l'eau</p>
      <div className="mt-2 flex items-center gap-3">
        {verdict.ok ? <ShieldCheck size={34} strokeWidth={2} aria-hidden /> : <ShieldAlert size={34} strokeWidth={2} aria-hidden />}
        <h2 className="text-[26px] leading-tight font-semibold tracking-tight">
          {verdict.ok ? 'Baignade autorisée' : 'Baignade déconseillée'}
        </h2>
      </div>
      {verdict.ok ? (
        <p className="mt-2 text-[15px] font-medium opacity-80">Eau équilibrée et désinfectée.</p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {verdict.reasons.map((r) => (
            <li key={r} className="rounded-full bg-black/10 px-3 py-1.5 text-[14px] font-semibold">
              {r}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-[13px] font-medium opacity-70">Dernière mesure {fmtAgo(lastMeasureAt, now)}</p>
    </section>
  )
}
