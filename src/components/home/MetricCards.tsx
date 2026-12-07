import { BatteryCharging, BatteryMedium, Droplets, FlaskConical, Thermometer, Waves } from 'lucide-react'
import type { ReactNode } from 'react'
import { fmt0, fmt1, fmtDuration } from '../../lib/format'
import { cx } from '../../lib/cx'
import { autonomyMinutes, CHLORINE, LEVEL_LABEL, PH, type WaterLevel } from '../../lib/water'
import { useSettings } from '../../state/SettingsContext'
import { useSimulation } from '../../state/SimulationContext'
import { Card } from '../ui/Card'
import { FillGauge, RangeGauge } from '../ui/Gauge'

function Metric({
  icon,
  label,
  value,
  unit,
  children,
  className,
  status,
}: {
  icon: ReactNode
  label: string
  value: string
  unit?: string
  children?: ReactNode
  className?: string
  status?: { text: string; ok: boolean }
}) {
  return (
    <Card className={cx('flex flex-col', className)}>
      <p className="flex items-center gap-1.5 truncate text-[13px] font-medium whitespace-nowrap text-muted">
        {icon}
        {label}
      </p>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <p className="tabular text-[28px] leading-none font-semibold tracking-tight">
          {value}
          {unit && <span className="ml-1 text-[14px] font-medium text-muted">{unit}</span>}
        </p>
        {status && (
          <span
            className={cx(
              'rounded-full px-2 py-0.5 text-[11.5px] font-semibold',
              status.ok ? 'bg-accent/15 text-accent-ink' : 'bg-warn/15 text-warn',
            )}
          >
            {status.text}
          </span>
        )}
      </div>
      {children}
    </Card>
  )
}

function LevelVisual({ level }: { level: WaterLevel }) {
  const y = level === 'optimal' ? 22 : level === 'low' ? 34 : 12
  return (
    <svg viewBox="0 0 120 56" className="mt-3 h-14 w-full" aria-hidden>
      <rect x="2" y="4" width="116" height="50" rx="10" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="2" />
      {/* Zone skimmer idéale */}
      <rect x="4" y="18" width="112" height="9" fill="#5cd6f0" fillOpacity=".18" />
      <path
        d={`M4 ${y} q 9 -3 18 0 t 18 0 t 18 0 t 18 0 t 18 0 t 18 0 V52 a 8 8 0 0 1 -8 0 H12 a 8 8 0 0 1 -8 -8 Z`}
        fill={level === 'optimal' ? '#5cd6f0' : '#ffa53d'}
        fillOpacity=".85"
        style={{ transition: 'all .8s cubic-bezier(.22,1,.36,1)' }}
      />
      <rect x="98" y="16" width="14" height="13" rx="3" fill="currentColor" fillOpacity=".35" />
    </svg>
  )
}

export function MetricCards() {
  const { readings, running } = useSimulation()
  const { unit } = useSettings().settings
  const toUnit = (c: number) => (unit === 'F' ? c * 1.8 + 32 : c)
  const { battery, ph, chlorine, temp, level } = readings
  const phOk = ph >= PH.idealMin && ph <= PH.idealMax
  const clOk = chlorine >= CHLORINE.idealMin && chlorine <= CHLORINE.idealMax

  return (
    <div className="grid grid-cols-2 gap-3">
      <Metric
        icon={running ? <BatteryMedium size={16} aria-hidden /> : <BatteryCharging size={16} aria-hidden />}
        label="Batterie"
        value={fmt0(battery)}
        unit="%"
        status={running ? undefined : { text: 'En charge', ok: true }}
      >
        <FillGauge value={battery} tone={battery < 15 ? 'danger' : battery < 30 ? 'warn' : 'accent'} label="Niveau de batterie" />
        <p className="mt-2.5 text-[13px] text-muted">≈ {fmtDuration(autonomyMinutes(battery))} d'autonomie</p>
      </Metric>

      <Metric
        icon={<FlaskConical size={16} aria-hidden />}
        label="pH"
        value={fmt1(ph)}
        status={{ text: phOk ? 'Idéal' : ph > PH.idealMax ? 'Élevé' : 'Bas', ok: phOk }}
      >
        <RangeGauge min={PH.min} max={PH.max} value={ph} idealMin={PH.idealMin} idealMax={PH.idealMax} label="pH" />
        <p className="mt-2.5 text-[13px] text-muted">Idéal 7,2 – 7,6</p>
      </Metric>

      <Metric
        icon={<Droplets size={16} aria-hidden />}
        label="Chlore libre"
        value={fmt1(chlorine)}
        unit="mg/L"
        status={{ text: clOk ? 'Idéal' : chlorine < CHLORINE.idealMin ? 'Bas' : 'Élevé', ok: clOk }}
      >
        <RangeGauge
          min={CHLORINE.min}
          max={CHLORINE.max}
          value={chlorine}
          idealMin={CHLORINE.idealMin}
          idealMax={CHLORINE.idealMax}
          label="Chlore libre"
        />
        <p className="mt-2.5 text-[13px] text-muted">Idéal 1 – 3 mg/L</p>
      </Metric>

      <Metric
        icon={<Waves size={16} aria-hidden />}
        label="Niveau d'eau"
        value={LEVEL_LABEL[level]}
        status={level === 'optimal' ? undefined : { text: 'À vérifier', ok: false }}
      >
        <LevelVisual level={level} />
      </Metric>

      <Metric
        icon={<Thermometer size={16} aria-hidden />}
        label="Température de l'eau"
        value={fmt1(toUnit(temp))}
        unit={unit === 'F' ? '°F' : '°C'}
        className="col-span-2"
        status={{ text: temp >= 24 && temp <= 29 ? 'Agréable' : temp < 24 ? 'Fraîche' : 'Chaude', ok: true }}
      >
        <RangeGauge
          min={toUnit(14)}
          max={toUnit(34)}
          value={toUnit(temp)}
          idealMin={toUnit(24)}
          idealMax={toUnit(29)}
          label="Température de l'eau"
        />
      </Metric>
    </div>
  )
}
