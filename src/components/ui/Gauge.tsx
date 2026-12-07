import { useEffect, useState } from 'react'
import { clamp } from '../../lib/format'
import { cx } from '../../lib/cx'

/** Petite hook : vaut 0 au montage puis la valeur réelle (remplissage animé). */
function useMountedValue(v: number) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(v))
    return () => cancelAnimationFrame(id)
  }, [v])
  return shown
}

/** Jauge horizontale avec zone idéale et curseur. */
export function RangeGauge({
  min,
  max,
  value,
  idealMin,
  idealMax,
  label,
}: {
  min: number
  max: number
  value: number
  idealMin: number
  idealMax: number
  label: string
}) {
  const pct = (n: number) => ((clamp(n, min, max) - min) / (max - min)) * 100
  const shown = useMountedValue(pct(value))
  const inIdeal = value >= idealMin && value <= idealMax
  return (
    <div className="relative mt-3 h-2.5" role="meter" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}>
      <div className="absolute inset-0 rounded-full bg-fg/[0.08]" />
      <div
        className="absolute inset-y-0 rounded-full bg-accent/55"
        style={{ left: `${pct(idealMin)}%`, width: `${pct(idealMax) - pct(idealMin)}%` }}
      />
      <div
        className={cx(
          'absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-surface shadow-md transition-[left] duration-1000 ease-out-soft',
          inIdeal ? 'bg-fg' : 'bg-warn',
        )}
        style={{ left: `${shown}%` }}
      />
    </div>
  )
}

/** Jauge de remplissage (batterie). */
export function FillGauge({ value, tone = 'accent', label }: { value: number; tone?: 'accent' | 'warn' | 'danger'; label: string }) {
  const shown = useMountedValue(clamp(value, 0, 100))
  return (
    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-fg/[0.08]" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
      <div
        className={cx(
          'h-full rounded-full transition-[width] duration-1000 ease-out-soft',
          tone === 'accent' && 'bg-accent',
          tone === 'warn' && 'bg-warn',
          tone === 'danger' && 'bg-danger',
        )}
        style={{ width: `${shown}%` }}
      />
    </div>
  )
}
