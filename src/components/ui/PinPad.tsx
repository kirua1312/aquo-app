import { Delete } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { cx } from '../../lib/cx'

interface Props {
  /** Renvoie true si le code est accepté. */
  onSubmit: (code: string) => boolean
  tone?: 'default' | 'onDanger'
  hint?: string
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del']

export function PinPad({ onSubmit, tone = 'default', hint }: Props) {
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)

  const press = useCallback(
    (k: string) => {
      setError(false)
      if (k === 'del') {
        setCode((c) => c.slice(0, -1))
        return
      }
      if (code.length >= 4) return
      const next = code + k
      setCode(next)
      if (next.length === 4) {
        window.setTimeout(() => {
          if (!onSubmit(next)) {
            setError(true)
            setShakeKey((n) => n + 1)
            setCode('')
          }
        }, 120)
      }
    },
    [code, onSubmit],
  )

  // Clavier physique
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace') press('del')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press])

  const onDanger = tone === 'onDanger'

  return (
    <div className="flex flex-col items-center">
      <div key={shakeKey} className={cx('flex gap-4', shakeKey > 0 && 'anim-shake')} aria-label={`${code.length} chiffres saisis sur 4`} role="status">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cx(
              'h-3.5 w-3.5 rounded-full border-2 transition-colors',
              onDanger ? 'border-white' : 'border-fg',
              i < code.length && (onDanger ? 'bg-white' : 'bg-fg'),
            )}
          />
        ))}
      </div>
      <p className={cx('mt-3 h-5 text-[14px] font-medium', onDanger ? 'text-white' : error ? 'text-danger' : 'text-muted')} aria-live="assertive">
        {error ? 'Code incorrect' : hint}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-x-6 gap-y-3">
        {KEYS.map((k, i) =>
          k === '' ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => press(k)}
              aria-label={k === 'del' ? 'Effacer' : k}
              className={cx(
                'flex h-[72px] w-[72px] items-center justify-center rounded-full text-[28px] font-medium transition-colors',
                k === 'del'
                  ? onDanger
                    ? 'text-white active:bg-white/15'
                    : 'text-fg active:bg-surface'
                  : onDanger
                    ? 'bg-white/15 text-white active:bg-white/30'
                    : 'bg-surface text-fg active:bg-surface-2',
              )}
            >
              {k === 'del' ? <Delete size={26} aria-hidden /> : k}
            </button>
          ),
        )}
      </div>
    </div>
  )
}
