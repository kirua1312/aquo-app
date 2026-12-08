import { restoreScroll } from './scrollLock'

/**
 * Entrées d'historique des Sheets (fermeture par le bouton retour du navigateur).
 * Un « retour silencieux » en cours bloque l'ajout de l'entrée suivante jusqu'à son popstate,
 * pour qu'une Sheet rouverte aussitôt ne soit pas refermée par le popstate de la précédente.
 */
let pending: Promise<void> | null = null

/** Retire l'entrée courante sans fermer quoi que ce soit, en conservant la position de la page. */
export function silentBack(): Promise<void> {
  const y = window.scrollY
  pending = new Promise<void>((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      window.removeEventListener('popstate', finish)
      pending = null
      restoreScroll(y)
      resolve()
    }
    window.addEventListener('popstate', finish)
    window.setTimeout(finish, 600)
    window.history.back()
  })
  return pending
}

/** Exécute `fn` dès qu'aucun retour silencieux n'est en cours. */
export function whenHistoryIdle(fn: () => void) {
  if (pending) void pending.then(fn)
  else fn()
}
