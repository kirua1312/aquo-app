import {
  Check,
  ChevronRight,
  Clock,
  FlaskConical,
  Info,
  LifeBuoy,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { ScenarioList } from '../components/home/DemoScenarioSheet'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { SectionTitle } from '../components/ui/SectionTitle'
import { Sheet } from '../components/ui/Sheet'
import { Toggle } from '../components/ui/Toggle'
import { BRAND } from '../config/brand'
import { ISSUE_TYPES, PAST_TICKETS, PLANS, USER, type PlanId, type Ticket } from '../data/profile'
import { cx } from '../lib/cx'
import { fmtDate } from '../lib/format'
import { usePersistentState } from '../lib/storage'
import { SCENARIOS } from '../lib/water'
import { useSettings } from '../state/SettingsContext'
import { useSimulation } from '../state/SimulationContext'
import { useToast } from '../state/ToastContext'

function Row({
  icon: Icon,
  label,
  value,
  href,
  onClick,
  children,
}: {
  icon: LucideIcon
  label: string
  value?: ReactNode
  href?: string
  onClick?: () => void
  children?: ReactNode
}) {
  const inner = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent-ink">
        <Icon size={18} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium">{label}</span>
        {value && <span className="block text-[14px] text-muted">{value}</span>}
      </span>
      {children ?? ((href || onClick) && <ChevronRight size={18} className="text-muted" aria-hidden />)}
    </>
  )
  const cls = 'flex min-h-[60px] w-full items-center gap-3 px-4 py-2 text-left active:bg-surface-2'
  if (href)
    return (
      <a href={href} className={cls}>
        {inner}
      </a>
    )
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={cls}>
        {inner}
      </button>
    )
  return <div className={cls}>{inner}</div>
}

function List({ children }: { children: ReactNode }) {
  return <div className="divide-y divide-line overflow-hidden rounded-[22px] bg-surface">{children}</div>
}

/* ------------------------------ Abonnement ------------------------------ */

function Subscription() {
  const { settings, update } = useSettings()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const current = PLANS.find((p) => p.id === settings.plan) ?? PLANS[1]

  const choose = (id: PlanId) => {
    update({ plan: id })
    setOpen(false)
    toast(`Formule ${PLANS.find((p) => p.id === id)?.name} activée (démo)`)
  }

  return (
    <>
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0a0b0c] via-[#0b2730] to-[#0b7d99] p-6 text-white">
        <div aria-hidden className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-accent/30 blur-3xl" />
        <p className="text-[12px] font-semibold tracking-[0.12em] text-white/60 uppercase">Formule actuelle</p>
        <div className="mt-1 flex items-baseline justify-between gap-3">
          <h3 className="text-[24px] font-semibold tracking-tight">{current.name}</h3>
          <p className="tabular shrink-0 text-[17px] font-semibold">
            {current.price} €<span className="text-[13px] font-medium text-white/60">/mois</span>
          </p>
        </div>
        <p className="mt-1 text-[13px] text-white/65">Renouvellement le {fmtDate(USER.renewal)}</p>
        <ul className="mt-4 space-y-2">
          {current.perks.map((p) => (
            <li key={p} className="flex items-center gap-2 text-[14px]">
              <Check size={16} className="shrink-0 text-accent" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2" aria-label="Comparatif des formules">
        {PLANS.map((p) => (
          <div
            key={p.id}
            className={cx(
              'rounded-[20px] p-3 ring-2',
              p.id === current.id ? 'bg-accent/12 ring-accent' : 'bg-surface ring-transparent',
            )}
          >
            <p className="truncate text-[13px] font-semibold">{p.name.replace(`${BRAND.name} `, '')}</p>
            <p className="tabular mt-0.5 text-[17px] font-semibold whitespace-nowrap">{p.price} €</p>
            <p className="text-[11px] font-medium text-muted">par mois</p>
            <p className="mt-1 text-[11.5px] leading-snug text-muted">{p.perks[0]}</p>
          </div>
        ))}
      </div>
      <Button variant="secondary" className="mt-3 w-full" onClick={() => setOpen(true)}>
        Changer de formule
      </Button>

      <Sheet open={open} onClose={() => setOpen(false)} title="Changer de formule">
        <div className="flex flex-col gap-3 pt-2">
          {PLANS.map((p) => {
            const active = p.id === current.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => choose(p.id)}
                aria-pressed={active}
                className={cx('rounded-[22px] p-4 text-left ring-2', active ? 'bg-accent/12 ring-accent' : 'bg-surface ring-transparent')}
              >
                <span className="flex items-baseline justify-between">
                  <span className="text-[17px] font-semibold">{p.name}</span>
                  <span className="tabular text-[16px] font-semibold">{p.price} €/mois</span>
                </span>
                <span className="mt-2 block space-y-1">
                  {p.perks.map((perk) => (
                    <span key={perk} className="flex items-center gap-2 text-[14px] text-muted">
                      <Check size={14} className="text-accent-ink" aria-hidden />
                      {perk}
                    </span>
                  ))}
                </span>
                {active && <span className="mt-2 block text-[13px] font-semibold text-accent-ink">Formule actuelle</span>}
              </button>
            )
          })}
          <p className="text-center text-[12px] text-muted">Démo : aucun paiement n’est effectué.</p>
        </div>
      </Sheet>
    </>
  )
}

/* ---------------------------------- SAV --------------------------------- */

function Support() {
  const toast = useToast()
  const [tickets, setTickets] = usePersistentState<Ticket[]>('tickets', [])
  const [open, setOpen] = useState(false)
  const [type, setType] = useState(ISSUE_TYPES[0])
  const [desc, setDesc] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<string | null>(null)

  const all = [...tickets, ...PAST_TICKETS]

  const openForm = () => {
    setSent(null)
    setDesc('')
    setError(null)
    setType(ISSUE_TYPES[0])
    setOpen(true)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (desc.trim().length < 10) return setError('Décrivez le problème en quelques mots (10 caractères minimum).')
    const id = String(4800 + Math.floor(Math.random() * 200))
    setTickets((t) => [{ id, subject: type, date: new Date().toLocaleDateString('sv-SE'), status: 'open' }, ...t])
    setSent(id)
    toast(`Demande #${id} envoyée`)
  }

  return (
    <>
      <Card className="flex items-center gap-3 py-4">
        <ShieldCheck size={26} className="shrink-0 text-ok" aria-hidden />
        <div>
          <p className="text-[15px] font-semibold">Garantie active</p>
          <p className="text-[13px] text-muted">Jusqu’au {fmtDate(USER.warrantyUntil)} · N° {USER.serial}</p>
        </div>
      </Card>
      <Button className="mt-3 w-full" onClick={openForm}>
        <LifeBuoy size={18} aria-hidden />
        Ouvrir une demande
      </Button>

      <h3 className="mt-5 mb-2 px-1 text-[15px] font-semibold">Historique</h3>
      <List>
        {all.map((t) => (
          <div key={t.id} className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-2">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium">{t.subject}</p>
              <p className="text-[13px] text-muted">
                Ticket #{t.id} · {fmtDate(t.date, { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
            <span
              className={cx(
                'shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold',
                t.status === 'open' ? 'bg-warn/15 text-warn' : 'bg-ok/15 text-ok',
              )}
            >
              {t.status === 'open' ? 'En cours' : 'Résolu'}
            </span>
          </div>
        ))}
      </List>

      <Sheet open={open} onClose={() => setOpen(false)} title="Nouvelle demande SAV">
        {sent ? (
          <div className="flex flex-col items-center py-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ok/15 text-ok">
              <Check size={32} aria-hidden />
            </span>
            <p className="mt-4 text-[22px] font-semibold tracking-tight">Demande envoyée</p>
            <p className="mt-1 text-[15px] text-muted">
              Ticket <span className="font-semibold text-fg">#{sent}</span> · réponse sous 24 h ouvrées
            </p>
            <Button className="mt-6 w-full" onClick={() => setOpen(false)}>
              Terminé
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="pt-2">
            <fieldset>
              <legend className="mb-2 text-[13px] font-medium text-muted">Type de problème</legend>
              <div className="flex flex-wrap gap-2">
                {ISSUE_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={type === t}
                    onClick={() => setType(t)}
                    className={cx(
                      'min-h-11 rounded-full px-4 text-[14px] font-medium',
                      type === t ? 'bg-fg text-bg' : 'bg-surface text-fg',
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>
            <label htmlFor="sav-desc" className="mt-5 block text-[13px] font-medium text-muted">
              Description
            </label>
            <textarea
              id="sav-desc"
              rows={4}
              value={desc}
              onChange={(e) => {
                setDesc(e.target.value)
                if (error) setError(null)
              }}
              placeholder="Depuis quand ? Que se passe-t-il exactement ?"
              aria-invalid={!!error}
              aria-describedby={error ? 'sav-error' : undefined}
              className={cx(
                'mt-1.5 w-full resize-none rounded-2xl bg-surface px-4 py-3 text-fg ring-1 outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-accent',
                error ? 'ring-danger' : 'ring-line',
              )}
            />
            {error && (
              <p id="sav-error" role="alert" className="mt-1.5 text-[13px] font-medium text-danger">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" className="mt-4 w-full">
              Envoyer la demande
            </Button>
            <p className="mt-2 text-center text-[12px] text-muted">Démo : la demande n’est pas réellement transmise.</p>
          </form>
        )}
      </Sheet>
    </>
  )
}

/* -------------------------------- Contacts ------------------------------- */

function Contacts() {
  const [chatOpen, setChatOpen] = useState(false)
  return (
    <>
      <List>
        <Row icon={Phone} label="Téléphone" value={BRAND.support.phone} href={BRAND.support.phoneHref} />
        <Row icon={Mail} label="Email" value={BRAND.support.email} href={`mailto:${BRAND.support.email}`} />
        <Row icon={MessageCircle} label="Chat / WhatsApp" value={BRAND.support.chat} onClick={() => setChatOpen(true)} />
        <Row icon={Clock} label="Horaires" value={BRAND.support.hours} />
      </List>
      <Sheet open={chatOpen} onClose={() => setChatOpen(false)} title="Chat avec le SAV">
        <div className="pt-2 pb-2">
          <div className="max-w-[85%] rounded-[20px] rounded-bl-md bg-surface px-4 py-3 text-[15px]">
            Bonjour {USER.firstName} 👋 Je suis Léa, conseillère {BRAND.name}. Comment puis-je vous aider avec votre {BRAND.robot} ?
          </div>
          <p className="mt-4 text-[13px] text-muted">
            Démo : le chat n’est pas connecté. En vrai, vous pourriez aussi nous écrire sur WhatsApp au {BRAND.support.chat}.
          </p>
        </div>
      </Sheet>
    </>
  )
}

/* ------------------------------- Paramètres ------------------------------ */

function SettingsSection() {
  const { settings, update } = useSettings()
  const { scenario } = useSimulation()
  const toast = useToast()
  const [scenarioOpen, setScenarioOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)

  const resetDemo = () => {
    try {
      Object.keys(window.localStorage)
        .filter((k) => k.startsWith(BRAND.storagePrefix))
        .forEach((k) => window.localStorage.removeItem(k))
    } catch {
      /* ignore */
    }
    toast('Démo réinitialisée', 'info')
    window.setTimeout(() => {
      window.location.hash = ''
      window.location.reload()
    }, 600)
  }

  return (
    <>
      <Card className="py-2">
        <Toggle label="Alertes qualité de l’eau" checked={settings.notifyWater} onChange={(v) => update({ notifyWater: v })} />
        <Toggle label="Fin de cycle de nettoyage" checked={settings.notifyCycle} onChange={(v) => update({ notifyCycle: v })} />
        <Toggle label="Alertes d’intrusion" checked={settings.notifyAlarm} onChange={(v) => update({ notifyAlarm: v })} />
      </Card>

      <div className="mt-3">
        <List>
          <div className="flex min-h-[60px] items-center justify-between gap-3 px-4">
            <span className="text-[15px] font-medium">Unité de température</span>
            <div className="flex rounded-full bg-surface-2 p-1 ring-1 ring-line" role="group" aria-label="Unité de température">
              {(['C', 'F'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={settings.unit === u}
                  onClick={() => update({ unit: u })}
                  className={cx(
                    'min-h-9 min-w-12 rounded-full px-3 text-[14px] font-semibold',
                    settings.unit === u ? 'bg-fg text-bg' : 'text-muted',
                  )}
                >
                  °{u}
                </button>
              ))}
            </div>
          </div>
          <Row
            icon={FlaskConical}
            label="Scénario de démonstration"
            value={SCENARIOS.find((s) => s.id === scenario)?.label}
            onClick={() => setScenarioOpen(true)}
          />
          <Row icon={Info} label="À propos" value={`${BRAND.name} · version 1.0.0`} onClick={() => setAboutOpen(true)} />
          <Row icon={RotateCcw} label="Réinitialiser la démo" value="Efface les réglages enregistrés" onClick={resetDemo} />
        </List>
      </div>

      <Sheet open={scenarioOpen} onClose={() => setScenarioOpen(false)} title="Scénario démo">
        <p className="mb-4 text-[14px] text-muted">Force les mesures simulées pour la présentation.</p>
        <ScenarioList onPicked={() => setScenarioOpen(false)} />
      </Sheet>

      <Sheet open={aboutOpen} onClose={() => setAboutOpen(false)} title="À propos">
        <div className="space-y-3 pt-2 text-[15px] leading-relaxed">
          <p>
            <strong>{BRAND.name}</strong> — application de pilotage du robot de piscine {BRAND.robot}. Version 1.0.0.
          </p>
          <p className="text-muted">
            Projet fictif réalisé dans le cadre d’un projet d’école. La marque, les produits, les personnes, les coordonnées et
            toutes les données affichées sont simulés. Aucune donnée n’est collectée ni envoyée.
          </p>
        </div>
      </Sheet>
    </>
  )
}

/* --------------------------------- Onglet -------------------------------- */

export function ProfileTab() {
  const initials = `${USER.firstName[0]}${USER.lastName[0]}`
  return (
    <div>
      <header className="flex items-center gap-4 px-1 pt-3 pb-2">
        <span
          aria-hidden
          className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-water-300 to-water-600 text-[26px] font-semibold text-white"
        >
          {initials}
        </span>
        <div className="min-w-0">
          <h1 className="text-[26px] leading-tight font-semibold tracking-tight">
            {USER.firstName} {USER.lastName}
          </h1>
          <p className="text-[14px] text-muted">Client depuis {USER.since}</p>
          <p className="tabular text-[13px] text-muted">
            {BRAND.robot} · N° {USER.serial}
          </p>
        </div>
      </header>

      <SectionTitle>Abonnement</SectionTitle>
      <Subscription />

      <SectionTitle>SAV</SectionTitle>
      <Support />

      <SectionTitle>Nous contacter</SectionTitle>
      <Contacts />

      <SectionTitle>Paramètres</SectionTitle>
      <SettingsSection />

      <p className="mt-8 text-center text-[12px] text-muted">
        {BRAND.name} · application fictive (projet d’école)
      </p>
    </div>
  )
}
