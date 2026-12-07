import { ArrowDownToLine, CalendarClock, Columns2, Sparkles, Waves, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AlarmSection } from '../components/AlarmSection'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Chip } from '../components/ui/Chip'
import { PageHeader, SectionTitle } from '../components/ui/SectionTitle'
import { Toggle } from '../components/ui/Toggle'
import {
  CYCLE_OPTIONS,
  DAY_LETTERS,
  DAY_NAMES,
  DEFAULT_SCHEDULE,
  MODES,
  PRESETS,
  type CleanMode,
  type PresetId,
  type Schedule,
} from '../data/schedule'
import { cx } from '../lib/cx'
import { fmtDuration } from '../lib/format'
import { describeNextRun, nextRun } from '../lib/schedule'
import { loadJSON, saveJSON } from '../lib/storage'
import { useToast } from '../state/ToastContext'

const MODE_ICONS: Record<CleanMode, LucideIcon> = {
  floor: ArrowDownToLine,
  walls: Columns2,
  waterline: Waves,
  full: Sparkles,
}

const STORAGE_KEY = 'schedule'

function TimeField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-1 flex-col gap-1.5 rounded-[20px] bg-surface-2 px-4 py-3 ring-1 ring-line">
      <span className="text-[12px] font-semibold tracking-wide text-muted uppercase">{label}</span>
      <input
        type="time"
        value={value}
        required
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="tabular min-h-9 w-full bg-transparent text-[24px] font-semibold tracking-tight text-fg outline-none"
      />
    </label>
  )
}

export function ScheduleTab({ focusAlarm }: { focusAlarm?: boolean }) {
  const toast = useToast()
  const [saved, setSaved] = useState<Schedule>(() => loadJSON(STORAGE_KEY, DEFAULT_SCHEDULE))
  const [draft, setDraft] = useState<Schedule>(saved)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (focusAlarm) document.getElementById('alarme')?.scrollIntoView({ block: 'start' })
  }, [focusAlarm])

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved])
  const next = describeNextRun(nextRun(draft, now), now)

  /** Toute modification manuelle bascule sur « Personnalisé ». */
  const edit = (patch: Partial<Schedule>) => setDraft((d) => ({ ...d, ...patch, preset: 'custom' }))

  const applyPreset = (id: PresetId) => {
    const p = PRESETS.find((x) => x.id === id)
    setDraft((d) => ({ ...d, ...(p?.values ?? {}), preset: id }))
  }

  const save = () => {
    saveJSON(STORAGE_KEY, draft)
    setSaved(draft)
    toast('Programmation enregistrée')
  }

  return (
    <div>
      <PageHeader title="Programmation" />

      <Card className="flex items-center gap-4 bg-gradient-to-br from-water-100 to-water-200 text-water-900 dark:from-water-900 dark:to-[#0a2a33] dark:text-water-100">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/60 dark:bg-white/10">
          <CalendarClock size={24} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold tracking-wide uppercase opacity-70">Prochain cycle</p>
          <p className="text-[20px] leading-tight font-semibold tracking-tight first-letter:uppercase" aria-live="polite">
            {next}
          </p>
          {draft.autoStart && (
            <p className="mt-0.5 text-[13px] opacity-75">
              {MODES.find((m) => m.id === draft.mode)?.label} · {fmtDuration(draft.cycleMinutes)}
            </p>
          )}
        </div>
      </Card>

      <Card className="mt-4 py-3">
        <Toggle
          label="Démarrage automatique"
          description="Le robot lance son cycle selon le planning ci-dessous."
          checked={draft.autoStart}
          onChange={(v) => setDraft((d) => ({ ...d, autoStart: v }))}
        />
      </Card>

      <div className={cx('transition-opacity duration-300', !draft.autoStart && 'opacity-50')}>
        <SectionTitle>Préréglages</SectionTitle>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {PRESETS.map((p) => (
            <Chip key={p.id} active={draft.preset === p.id} onClick={() => applyPreset(p.id)}>
              {p.label}
            </Chip>
          ))}
        </div>

        <SectionTitle>Plage horaire</SectionTitle>
        <div className="flex gap-3">
          <TimeField label="Début" value={draft.start} onChange={(v) => edit({ start: v })} />
          <TimeField label="Fin" value={draft.end} onChange={(v) => edit({ end: v })} />
        </div>

        <SectionTitle>Jours</SectionTitle>
        <div className="flex justify-between gap-1" role="group" aria-label="Jours de nettoyage">
          {DAY_LETTERS.map((l, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={draft.days[i]}
              aria-label={DAY_NAMES[i]}
              onClick={() => edit({ days: draft.days.map((v, j) => (j === i ? !v : v)) })}
              className={cx(
                'flex h-11 w-11 items-center justify-center rounded-full text-[15px] font-semibold transition-colors',
                draft.days[i] ? 'bg-accent text-black' : 'bg-surface text-muted',
              )}
            >
              {l}
            </button>
          ))}
        </div>

        <SectionTitle>Durée du cycle</SectionTitle>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {CYCLE_OPTIONS.map((m) => (
            <Chip key={m} active={draft.cycleMinutes === m} onClick={() => edit({ cycleMinutes: m })}>
              {fmtDuration(m)}
            </Chip>
          ))}
        </div>

        <SectionTitle>Type de nettoyage</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          {MODES.map((m) => {
            const Icon = MODE_ICONS[m.id]
            const active = draft.mode === m.id
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => edit({ mode: m.id })}
                className={cx(
                  'flex min-h-[88px] flex-col items-start justify-between rounded-[22px] p-4 text-left ring-2 transition-colors',
                  active ? 'bg-accent/15 ring-accent' : 'bg-surface ring-transparent',
                )}
              >
                <Icon size={22} className={active ? 'text-accent-ink' : 'text-muted'} aria-hidden />
                <span>
                  <span className="block text-[15px] font-semibold">{m.label}</span>
                  <span className="block text-[12px] text-muted">{m.hint}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-6">
        <Button size="lg" className="w-full" onClick={save} disabled={!dirty}>
          Enregistrer
        </Button>
        <p className="mt-2 h-4 text-center text-[12px] text-muted" aria-live="polite">
          {dirty ? 'Modifications non enregistrées' : 'Réglages à jour'}
        </p>
      </div>

      <div className="mt-6 border-t border-line pt-2">
        <AlarmSection />
      </div>
    </div>
  )
}
