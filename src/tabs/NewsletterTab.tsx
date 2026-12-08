import { ChevronRight, Mail } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { ArticleArt } from '../components/ArticleArt'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PageHeader, SectionTitle } from '../components/ui/SectionTitle'
import { Sheet } from '../components/ui/Sheet'
import { Toggle } from '../components/ui/Toggle'
import { BRAND } from '../config/brand'
import { ARTICLES, type Article } from '../data/articles'
import { cx } from '../lib/cx'
import { fmtDate } from '../lib/format'
import { silentBack } from '../lib/sheetHistory'
import { usePersistentState } from '../lib/storage'
import { useToast } from '../state/ToastContext'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function Subscription() {
  const toast = useToast()
  const [sub, setSub] = usePersistentState('newsletter', { subscribed: false, email: '' })
  const [wantsIn, setWantsIn] = useState(sub.subscribed)
  const [email, setEmail] = useState(sub.email)
  const [error, setError] = useState<string | null>(null)

  const onToggle = (v: boolean) => {
    setWantsIn(v)
    setError(null)
    if (!v && sub.subscribed) {
      setSub({ subscribed: false, email: sub.email })
      toast('Désinscription prise en compte', 'info')
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!value) return setError('Saisissez votre adresse email.')
    if (!EMAIL_RE.test(value)) return setError('Adresse email invalide (ex. prenom@exemple.fr).')
    setError(null)
    setSub({ subscribed: true, email: value })
    toast('Inscription confirmée')
  }

  return (
    <Card>
      <Toggle
        label={`Newsletter ${BRAND.name}`}
        description="Conseils d’entretien, nouveautés produit et offres, une fois par mois."
        checked={wantsIn}
        onChange={onToggle}
      />
      {wantsIn &&
        (sub.subscribed ? (
          <p className="mt-3 flex items-center gap-2 rounded-2xl bg-accent/12 px-4 py-3 text-[14px] text-accent-ink">
            <Mail size={16} aria-hidden />
            <span>
              Inscrit avec <strong className="font-semibold">{sub.email}</strong>
            </span>
          </p>
        ) : (
          <form onSubmit={onSubmit} noValidate className="anim-fade-in mt-3">
            <label htmlFor="nl-email" className="text-[13px] font-medium text-muted">
              Adresse email
            </label>
            <input
              id="nl-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="prenom@exemple.fr"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError(null)
              }}
              aria-invalid={!!error}
              aria-describedby={error ? 'nl-error' : undefined}
              className={cx(
                'mt-1.5 min-h-12 w-full rounded-2xl bg-surface-2 px-4 text-fg ring-1 outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-accent',
                error ? 'ring-danger' : 'ring-line',
              )}
            />
            {error && (
              <p id="nl-error" className="mt-1.5 text-[13px] font-medium text-danger" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" className="mt-3 w-full">
              S’inscrire
            </Button>
            <p className="mt-2 text-center text-[11.5px] text-muted">Démo : aucune donnée n’est envoyée.</p>
          </form>
        ))}
    </Card>
  )
}

function ArticleCard({ a, onOpen }: { a: Article; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group block w-full overflow-hidden rounded-[26px] bg-surface text-left transition-transform active:scale-[0.99]"
    >
      <ArticleArt art={a.art} className="h-36 w-full" />
      <div className="p-5">
        <p className="text-[12px] font-semibold tracking-wide text-accent-ink uppercase">{a.tag}</p>
        <h3 className="mt-1 text-[18px] leading-snug font-semibold tracking-tight">{a.title}</h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{a.summary}</p>
        <p className="mt-3 flex items-center justify-between text-[13px] text-muted">
          <span>
            {fmtDate(a.date, { day: 'numeric', month: 'short', year: 'numeric' })} · {a.readMinutes} min de lecture
          </span>
          <ChevronRight size={18} aria-hidden />
        </p>
      </div>
    </button>
  )
}

export function NewsletterTab({ articleId, onOpen }: { articleId: string | null; onOpen: (id: string | null) => void }) {
  const current = ARTICLES.find((a) => a.id === articleId) ?? null
  const openedInApp = useRef(false)

  const open = (id: string) => {
    openedInApp.current = true
    onOpen(id)
  }
  const close = () => {
    if (openedInApp.current) void silentBack()
    else onOpen(null)
    openedInApp.current = false
  }

  return (
    <div>
      <PageHeader title="Newsletter" subtitle={`Conseils et actualités ${BRAND.name}`} />
      <Subscription />

      <SectionTitle>Derniers articles</SectionTitle>
      <div className="flex flex-col gap-4">
        {ARTICLES.map((a) => (
          <ArticleCard key={a.id} a={a} onOpen={() => open(a.id)} />
        ))}
      </div>

      <Sheet open={!!current} onClose={close} full title="Newsletter" manageHistory={false}>
        {current && (
          <article className="pb-6">
            <ArticleArt art={current.art} className="-mx-5 h-48 w-[calc(100%+2.5rem)] max-w-none" />
            <p className="mt-5 text-[12px] font-semibold tracking-wide text-accent-ink uppercase">{current.tag}</p>
            <h2 id="article-title" className="mt-1 text-[28px] leading-tight font-semibold tracking-tight">
              {current.title}
            </h2>
            <p className="mt-2 text-[14px] text-muted">
              {fmtDate(current.date)} · {current.readMinutes} min de lecture
            </p>
            <div className="mt-5 space-y-4 text-[17px] leading-[1.6]">
              {current.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </article>
        )}
      </Sheet>
    </div>
  )
}
