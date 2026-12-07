import { CheckCircle2, Info, XCircle } from 'lucide-react'
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'

type Tone = 'success' | 'info' | 'error'
interface ToastItem {
  id: number
  message: string
  tone: Tone
}

const ToastCtx = createContext<(message: string, tone?: Tone) => void>(() => {})

export function useToast() {
  return useContext(ToastCtx)
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const seq = useRef(0)

  const push = useCallback((message: string, tone: Tone = 'success') => {
    const id = ++seq.current
    setItems((list) => [...list.slice(-2), { id, message, tone }])
    window.setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 2800)
  }, [])

  const value = useMemo(() => push, [push])

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex flex-col items-center gap-2 px-4"
        style={{ paddingTop: 'calc(env(safe-area-inset-top) + 12px)' }}
      >
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className="anim-toast-in flex max-w-sm items-center gap-2.5 rounded-full bg-fg px-5 py-3 text-[15px] font-medium text-bg shadow-xl shadow-black/20"
          >
            {t.tone === 'success' && <CheckCircle2 size={18} className="shrink-0 text-accent" aria-hidden />}
            {t.tone === 'info' && <Info size={18} className="shrink-0 text-accent" aria-hidden />}
            {t.tone === 'error' && <XCircle size={18} className="shrink-0 text-danger" aria-hidden />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
