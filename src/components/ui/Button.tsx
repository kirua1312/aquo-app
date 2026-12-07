import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../../lib/cx'

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger'
type Size = 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-fg text-bg active:opacity-80',
  accent: 'bg-accent text-black active:brightness-95',
  secondary: 'bg-surface-2 text-fg ring-1 ring-line active:bg-surface',
  ghost: 'bg-transparent text-accent-ink active:bg-surface',
  danger: 'bg-danger text-white active:brightness-95',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold transition-[transform,opacity,background-color] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40',
        size === 'md' ? 'min-h-11 px-5 text-[15px]' : 'min-h-14 px-7 text-[17px]',
        variants[variant],
        className,
      )}
      {...rest}
    />
  )
}
