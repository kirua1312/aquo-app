import { CalendarClock, House, Newspaper, UserRound, type LucideIcon } from 'lucide-react'
import { cx } from '../lib/cx'
import type { Tab } from '../lib/useHashRoute'

const ITEMS: Array<{ id: Tab; label: string; icon: LucideIcon }> = [
  { id: 'accueil', label: 'Accueil', icon: House },
  { id: 'programmation', label: 'Programmation', icon: CalendarClock },
  { id: 'newsletter', label: 'Newsletter', icon: Newspaper },
  { id: 'profil', label: 'Profil', icon: UserRound },
]

export function TabBar({ current, onChange }: { current: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line backdrop-blur-xl backdrop-saturate-150"
      style={{ background: 'var(--tabbar)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto grid max-w-[520px] grid-cols-4 px-2">
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const active = id === current
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onChange(id)}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'flex min-h-[58px] w-full flex-col items-center justify-center gap-1 pt-1.5 pb-1 text-[10.5px] font-medium tracking-tight transition-colors',
                  active ? 'text-accent-ink' : 'text-muted',
                )}
              >
                <Icon size={24} strokeWidth={active ? 2.2 : 1.8} aria-hidden />
                <span>{label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
