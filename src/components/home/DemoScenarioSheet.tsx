import { Check } from 'lucide-react'
import { cx } from '../../lib/cx'
import { SCENARIOS } from '../../lib/water'
import { useSimulation } from '../../state/SimulationContext'
import { useToast } from '../../state/ToastContext'
import { Sheet } from '../ui/Sheet'

export function ScenarioList({ onPicked }: { onPicked?: () => void }) {
  const { scenario, setScenario } = useSimulation()
  const toast = useToast()
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-[22px] bg-surface">
      {SCENARIOS.map((s) => (
        <li key={s.id}>
          <button
            type="button"
            onClick={() => {
              setScenario(s.id)
              onPicked?.()
              toast(`Scénario « ${s.label} » appliqué`, 'info')
            }}
            aria-pressed={scenario === s.id}
            className="flex min-h-14 w-full items-center justify-between gap-3 px-4 text-left active:bg-surface-2"
          >
            <span>
              <span className="block text-[16px] font-medium">{s.label}</span>
              <span className="block text-[13px] text-muted">{s.hint}</span>
            </span>
            <Check size={20} aria-hidden className={cx('text-accent-ink', scenario !== s.id && 'invisible')} />
          </button>
        </li>
      ))}
    </ul>
  )
}

export function DemoScenarioSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Scénario démo">
      <p className="mb-4 text-[14px] text-muted">Force les mesures simulées pour la présentation.</p>
      <ScenarioList onPicked={onClose} />
      <div className="h-2" />
    </Sheet>
  )
}
