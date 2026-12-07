import { Pause, Play } from 'lucide-react'
import { useState } from 'react'
import { DemoScenarioSheet } from '../components/home/DemoScenarioSheet'
import { MetricCards } from '../components/home/MetricCards'
import { WaterStatusCard } from '../components/home/WaterStatusCard'
import { RobotStage } from '../components/robot/RobotStage'
import { Button } from '../components/ui/Button'
import { SectionTitle } from '../components/ui/SectionTitle'
import { BRAND } from '../config/brand'
import { cx } from '../lib/cx'
import { fmtAgo } from '../lib/format'
import type { Tab } from '../lib/useHashRoute'
import { useSimulation } from '../state/SimulationContext'

export function HomeTab({ onNavigate }: { onNavigate: (t: Tab) => void }) {
  const { running, zone, start, stop, lastMeasureAt, now } = useSimulation()
  const [demoOpen, setDemoOpen] = useState(false)
  void onNavigate

  return (
    <div>
      <header className="flex items-center justify-between px-1 pt-1 pb-4">
        <div>
          <p className="text-[13px] font-semibold tracking-[0.18em] text-muted">{BRAND.name}</p>
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight">{BRAND.robot}</h1>
        </div>
        <div id="home-header-slot" />
      </header>

      <RobotStage running={running} />

      <div className="mt-5 flex flex-col items-center gap-4">
        <p className="flex items-center gap-2 text-[15px] font-medium" aria-live="polite">
          <span
            aria-hidden
            className={cx('h-2.5 w-2.5 rounded-full', running ? 'bg-accent shadow-[0_0_0_4px_rgba(92,214,240,0.25)]' : 'bg-fg/25')}
          />
          {running ? (
            <span>
              En nettoyage <span className="text-muted">· {zone}</span>
            </span>
          ) : (
            <span>En veille</span>
          )}
        </p>
        <Button size="lg" variant={running ? 'secondary' : 'primary'} className="min-w-[200px]" onClick={running ? stop : start}>
          {running ? <Pause size={20} aria-hidden /> : <Play size={20} aria-hidden />}
          {running ? 'Arrêter' : 'Démarrer'}
        </Button>
      </div>

      <WaterStatusCard onSecretLongPress={() => setDemoOpen(true)} />

      <SectionTitle action={<span className="text-[12px] text-muted">Mesure {fmtAgo(lastMeasureAt, now)}</span>}>
        Mesures
      </SectionTitle>
      <MetricCards />

      <DemoScenarioSheet open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  )
}
