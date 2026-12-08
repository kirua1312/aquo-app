import { TriangleAlert, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { BRAND } from '../config/brand'
import { lockScroll, unlockScroll } from '../lib/scrollLock'
import { DEMO_CODE, useAlarm } from '../state/AlarmContext'
import { useToast } from '../state/ToastContext'
import { PinPad } from './ui/PinPad'

/** Overlay plein écran rouge (≤ 1 clignotement / s) pendant une intrusion simulée. */
export function IntrusionOverlay() {
  const { intrusionAt } = useAlarm()
  if (!intrusionAt) return null
  return <Overlay key={intrusionAt} intrusionAt={intrusionAt} />
}

function Overlay({ intrusionAt }: { intrusionAt: number }) {
  const { disarm, muteSiren } = useAlarm()
  const toast = useToast()
  const [askCode, setAskCode] = useState(false)
  const [muted, setMuted] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    lockScroll()
    btn.current?.focus({ preventScroll: true })
    return () => unlockScroll()
  }, [])
  const time = new Date(intrusionAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="intrusion-title"
      className="anim-alarm-flash fixed inset-0 z-[90] flex flex-col items-center overflow-y-auto px-6 text-center text-white"
      style={{ paddingTop: 'calc(env(safe-area-inset-top) + 40px)', paddingBottom: 'calc(env(safe-area-inset-bottom) + 28px)' }}
    >
      <div className="flex flex-1 flex-col items-center justify-center">
        <TriangleAlert size={72} strokeWidth={1.8} aria-hidden />
        <h2 id="intrusion-title" className="mt-5 text-[30px] leading-tight font-bold tracking-tight">
          ⚠ Mouvement détecté dans la piscine
        </h2>
        <p className="mt-3 text-[17px] font-medium text-white/85">
          Détection à {time} · {BRAND.robot}
        </p>
        <p className="mt-1 text-[14px] text-white/70">Vérifiez immédiatement le bassin.</p>
      </div>

      {askCode ? (
        <div className="mt-6">
          <PinPad
            tone="onDanger"
            hint={`Code démo : ${DEMO_CODE}`}
            onSubmit={(c) => {
              const ok = disarm(c)
              if (ok) toast('Alarme désactivée')
              return ok
            }}
          />
          <button type="button" className="mt-4 min-h-11 px-4 text-[15px] font-medium text-white/80 underline" onClick={() => setAskCode(false)}>
            Retour
          </button>
        </div>
      ) : (
        <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
          <button
            ref={btn}
            type="button"
            onClick={() => setAskCode(true)}
            className="min-h-14 rounded-full bg-white text-[18px] font-semibold text-[#b3120d] active:scale-[0.98]"
          >
            Désactiver
          </button>
          {!muted && (
            <button
              type="button"
              onClick={() => {
                muteSiren()
                setMuted(true)
              }}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full text-[15px] font-medium text-white/85"
            >
              <VolumeX size={18} aria-hidden /> Couper la sirène
            </button>
          )}
        </div>
      )}
    </div>
  )
}
