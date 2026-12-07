import { ShieldCheck, ShieldOff } from 'lucide-react'
import { cx } from '../lib/cx'
import { useAlarm } from '../state/AlarmContext'

export function AlarmBadge({ onClick }: { onClick: () => void }) {
  const { armed } = useAlarm()
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold',
        armed ? 'bg-danger/12 text-danger' : 'bg-surface text-muted',
      )}
      aria-label={armed ? 'Alarme active, voir les réglages' : 'Alarme désactivée, voir les réglages'}
    >
      {armed ? (
        <>
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-danger" />
          </span>
          <ShieldCheck size={15} aria-hidden />
          Alarme active
        </>
      ) : (
        <>
          <ShieldOff size={15} aria-hidden />
          Alarme off
        </>
      )}
    </button>
  )
}
