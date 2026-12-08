import { ChevronLeft, X } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../lib/cx'
import { lockScroll, unlockScroll } from '../../lib/scrollLock'
import { silentBack, whenHistoryIdle } from '../../lib/sheetHistory'

interface Props {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  /** Plein écran (article, formules, SAV, chat) plutôt que panneau ancré en bas. */
  full?: boolean
  /**
   * Ajoute une entrée d'historique pour fermer avec le bouton retour du navigateur.
   * À désactiver si l'ouverture est déjà pilotée par le hash (ex. article).
   */
  manageHistory?: boolean
}

/** Feuille modale (portal) : plein écran ou ancrée en bas, safe areas, scroll verrouillé, retour navigateur. */
export function Sheet(props: Props) {
  if (!props.open) return null
  return createPortal(<SheetPanel {...props} />, document.body)
}

function SheetPanel({ onClose, title, children, full, manageHistory = true }: Props) {
  const titleId = useId()
  const scroller = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  /** Un clic n'est accepté que si le doigt s'est posé APRÈS l'ouverture (évite le tap fantôme d'un appui long). */
  const pointerSinceOpen = useRef(false)
  const backdropDown = useRef(false)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ y: number; id: number } | null>(null)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  // Ouverture : verrou du scroll, page inerte, contenu en haut, focus sur l'en-tête sans défilement.
  useLayoutEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const root = document.getElementById('root')
    lockScroll()
    root?.setAttribute('inert', '')
    if (scroller.current) scroller.current.scrollTop = 0
    heading.current?.focus({ preventScroll: true })
    return () => {
      root?.removeAttribute('inert')
      unlockScroll()
      previous?.focus?.({ preventScroll: true })
    }
  }, [])

  // Bouton retour du navigateur.
  useEffect(() => {
    if (!manageHistory) return
    const token = Math.random().toString(36).slice(2)
    let active = true
    let pushed = false
    let popped = false
    const onPop = () => {
      popped = true
      onCloseRef.current()
    }
    whenHistoryIdle(() => {
      if (!active) return
      window.history.pushState({ ...(window.history.state ?? {}), aquoSheet: token }, '')
      pushed = true
      window.addEventListener('popstate', onPop)
    })
    return () => {
      active = false
      window.removeEventListener('popstate', onPop)
      // Fermeture par l'interface : on retire l'entrée ajoutée (différé pour StrictMode).
      if (pushed && !popped)
        window.setTimeout(() => {
          if (window.history.state?.aquoSheet === token) void silentBack()
        }, 0)
    }
  }, [manageHistory])

  // Échap + piège à focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
      } else if (e.key === 'Tab' && panel.current) {
        const items = panel.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, textarea, select, [tabindex]:not([tabindex="-1"])',
        )
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && (document.activeElement === first || document.activeElement === heading.current)) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const closeBtn = (
    <button
      type="button"
      onClick={onClose}
      aria-label={full ? 'Retour' : 'Fermer'}
      className={cx(
        'flex h-11 shrink-0 items-center justify-center rounded-full text-fg active:opacity-70',
        full ? '-ml-1 gap-0.5 pr-3 pl-1 text-accent-ink' : 'w-11 bg-surface',
      )}
    >
      {full ? (
        <>
          <ChevronLeft size={26} aria-hidden />
          <span className="text-[16px] font-medium">Retour</span>
        </>
      ) : (
        <X size={20} aria-hidden />
      )}
    </button>
  )

  // Glisser vers le bas pour fermer (panneau bas, depuis l'en-tête).
  const dragHandlers = full
    ? {}
    : {
        onPointerDown: (e: React.PointerEvent) => {
          if ((e.target as HTMLElement).closest('button')) return
          drag.current = { y: e.clientY, id: e.pointerId }
          setDragging(true)
          ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
        },
        onPointerMove: (e: React.PointerEvent) => {
          if (drag.current?.id === e.pointerId) setDragY(Math.max(0, e.clientY - drag.current.y))
        },
        onPointerUp: () => {
          if (dragY > 90) onClose()
          drag.current = null
          setDragging(false)
          setDragY(0)
        },
        onPointerCancel: () => {
          drag.current = null
          setDragging(false)
          setDragY(0)
        },
      }

  return (
    <div
      className="sheet-root"
      role="presentation"
      onPointerDownCapture={() => {
        pointerSinceOpen.current = true
      }}
      onClickCapture={(e) => {
        // e.detail === 0 : clic clavier (Entrée/Espace), toujours accepté.
        if (!pointerSinceOpen.current && e.detail !== 0) {
          e.preventDefault()
          e.stopPropagation()
        }
      }}
    >
      {!full && (
        <div
          aria-hidden
          className="sheet-backdrop absolute inset-0 bg-black/45"
          onPointerDown={() => {
            backdropDown.current = true
          }}
          onClick={() => {
            if (backdropDown.current) onClose()
            backdropDown.current = false
          }}
        />
      )}
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cx(
          'sheet-panel absolute flex flex-col bg-bg text-fg',
          full ? 'inset-0' : 'sheet-bottom inset-x-0 bottom-0 mx-auto w-full max-w-[520px] rounded-t-[28px] shadow-2xl',
        )}
        style={{
          paddingTop: full ? 'env(safe-area-inset-top)' : undefined,
          // « translate » (et non transform) pour ne pas entrer en conflit avec l'animation d'ouverture.
          translate: dragY ? `0 ${dragY}px` : undefined,
          transition: dragging ? 'none' : 'translate .2s ease-out',
        }}
      >
        <div
          {...dragHandlers}
          className={cx('shrink-0 touch-none', full ? 'border-b border-line' : '')}
        >
          {!full && <div aria-hidden className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-fg/20" />}
          <div className={cx('relative flex items-center gap-2', full ? 'min-h-14 px-3' : 'px-5 pt-2 pb-2')}>
            {full && closeBtn}
            <h2
              id={titleId}
              ref={heading}
              tabIndex={-1}
              className={cx(
                'min-w-0 truncate font-semibold tracking-tight outline-none',
                full ? 'pointer-events-none absolute inset-x-[110px] text-center text-[17px]' : 'flex-1 text-[20px]',
              )}
            >
              {title}
            </h2>
            {!full && closeBtn}
          </div>
        </div>
        <div
          ref={scroller}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 24px)', WebkitOverflowScrolling: 'touch' }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
