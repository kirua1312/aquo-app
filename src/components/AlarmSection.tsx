import { BellRing, Siren } from 'lucide-react'
import { useState } from 'react'
import { cx } from '../lib/cx'
import { fmtTime } from '../lib/format'
import { DEMO_CODE, useAlarm } from '../state/AlarmContext'
import { useToast } from '../state/ToastContext'
import { Button } from './ui/Button'
import { PinPad } from './ui/PinPad'
import { SectionTitle } from './ui/SectionTitle'
import { Sheet } from './ui/Sheet'

export function AlarmSection() {
  const { armed, armedAt, arm, disarm, simulateIntrusion } = useAlarm()
  const toast = useToast()
  const [pinOpen, setPinOpen] = useState(false)

  return (
    <section id="alarme" aria-labelledby="alarm-title" className="scroll-mt-6">
      <SectionTitle>
        <span id="alarm-title">Alarme</span>
      </SectionTitle>
      <div
        className={cx(
          'rounded-[28px] p-6 text-center ring-1 transition-colors duration-500',
          armed ? 'bg-danger/[0.07] ring-danger/30' : 'bg-surface ring-line',
        )}
      >
        <div className="flex justify-center py-3">
          <button
            type="button"
            onClick={() => {
              if (armed) setPinOpen(true)
              else {
                arm()
                toast('Alarme activée')
              }
            }}
            aria-pressed={armed}
            className={cx(
              'flex h-[148px] w-[148px] flex-col items-center justify-center gap-2 rounded-full bg-danger text-white shadow-[0_18px_40px_-12px_rgba(229,48,42,0.6)] transition-transform active:scale-95',
              armed && 'anim-alarm-pulse',
            )}
          >
            <Siren size={40} strokeWidth={1.8} aria-hidden />
            <span className="px-3 text-[15px] leading-tight font-semibold">{armed ? 'Désarmer' : "Activer l'alarme"}</span>
          </button>
        </div>

        <p className={cx('mt-4 text-[18px] font-semibold tracking-tight', armed ? 'text-danger' : 'text-fg')} aria-live="polite">
          {armed ? 'Alarme active – surveillance du bassin' : 'Alarme désactivée'}
        </p>
        {armed && armedAt && <p className="mt-1 text-[13px] text-muted">Armée à {fmtTime(new Date(armedAt))}</p>}

        <p className="mx-auto mt-4 max-w-[34ch] text-[14px] leading-relaxed text-muted">
          À activer quand vous quittez les lieux ou quand personne ne se baigne : tout contact ou mouvement dans l'eau
          déclenche l'alarme.
        </p>
        <p className="mt-3 text-[12px] text-muted">
          Désarmement par code à 4 chiffres · code démo : <span className="tabular font-semibold">{DEMO_CODE}</span>
        </p>

        {armed && (
          <Button variant="ghost" className="mt-4 text-danger" onClick={simulateIntrusion}>
            <BellRing size={18} aria-hidden />
            Simuler une intrusion (démo)
          </Button>
        )}
      </div>

      <Sheet open={pinOpen} onClose={() => setPinOpen(false)} title="Désarmer l'alarme">
        <div className="pt-4 pb-2">
          <PinPad
            hint={`Code démo : ${DEMO_CODE}`}
            onSubmit={(c) => {
              const ok = disarm(c)
              if (ok) {
                setPinOpen(false)
                toast('Alarme désactivée')
              }
              return ok
            }}
          />
        </div>
      </Sheet>
    </section>
  )
}
