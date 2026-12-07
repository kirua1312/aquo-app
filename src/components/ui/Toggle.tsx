import { cx } from '../../lib/cx'

interface Props {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description?: string
  className?: string
}

/** Interrupteur type iOS, toute la ligne est cliquable (cible ≥ 44 px). */
export function Toggle({ checked, onChange, label, description, className }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cx('flex min-h-11 w-full items-center justify-between gap-4 py-1 text-left', className)}
    >
      <span className="min-w-0">
        <span className="block text-[16px] font-medium">{label}</span>
        {description && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{description}</span>}
      </span>
      <span
        aria-hidden
        className={cx(
          'relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200',
          checked ? 'bg-accent' : 'bg-black/15 dark:bg-white/20',
        )}
      >
        <span
          className={cx(
            'absolute top-[2px] left-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-md transition-transform duration-200 ease-out-soft',
            checked && 'translate-x-5',
          )}
        />
      </span>
    </button>
  )
}
