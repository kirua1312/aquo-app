import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

interface Props {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  /** Plein écran (lecteur d'article) plutôt que panneau bas. */
  full?: boolean
  /** Masque le bouton fermer (ex. saisie de code obligatoire). */
  hideClose?: boolean
  labelledBy?: string
}

/** Feuille modale basée sur <dialog> (focus piégé, Échap, fond inerte). */
export function Sheet({ open, onClose, title, children, full, hideClose, labelledBy }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      document.documentElement.style.overflow = 'hidden'
    } else if (!open && d.open) {
      d.close()
    }
    if (!open) document.documentElement.style.overflow = ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={labelledBy ? undefined : title}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {open && (
        <div className="flex h-full w-full items-end justify-center" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <div
            className={cx(
              'sheet-panel relative w-full max-w-[520px] overflow-y-auto overscroll-contain bg-bg text-fg shadow-2xl',
              full ? 'h-full' : 'max-h-[92dvh] rounded-t-[30px]',
            )}
            style={{
              paddingBottom: 'calc(env(safe-area-inset-bottom) + 24px)',
              paddingTop: full ? 'env(safe-area-inset-top)' : undefined,
            }}
          >
            {!full && <div aria-hidden className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-fg/15" />}
            {(title || !hideClose) && (
              <div className={cx('sticky top-0 z-10 flex items-center justify-between gap-3 bg-bg/90 px-5 backdrop-blur-xl', full ? 'py-2' : 'pt-3 pb-2')}>
                {title ? <h2 className="text-[20px] font-semibold tracking-tight">{title}</h2> : <span />}
                {!hideClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fermer"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-fg active:opacity-70"
                  >
                    <X size={20} aria-hidden />
                  </button>
                )}
              </div>
            )}
            <div className="px-5">{children}</div>
          </div>
        </div>
      )}
    </dialog>
  )
}
