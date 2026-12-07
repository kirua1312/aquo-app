import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../../lib/cx'

export function Chip({ active, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cx(
        'inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-4 text-[14px] font-medium whitespace-nowrap transition-colors duration-150',
        active ? 'bg-fg text-bg' : 'bg-surface text-fg active:bg-surface-2',
        className,
      )}
      {...rest}
    />
  )
}
