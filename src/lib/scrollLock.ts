/**
 * Verrouillage du scroll de la page compatible iOS Safari :
 * body en position fixed décalé de -scrollY, puis restauration exacte.
 * Compteur de références pour gérer plusieurs verrous simultanés.
 */
let count = 0
let savedY = 0

export function lockScroll() {
  if (count++ > 0) return
  savedY = window.scrollY
  const s = document.body.style
  s.position = 'fixed'
  s.top = `-${savedY}px`
  s.left = '0'
  s.right = '0'
  s.width = '100%'
  s.overflow = 'hidden'
}

export function unlockScroll() {
  if (count === 0 || --count > 0) return
  const s = document.body.style
  s.position = ''
  s.top = ''
  s.left = ''
  s.right = ''
  s.width = ''
  s.overflow = ''
  restoreScroll(savedY)
}

/**
 * Remet la page à `y`, puis le réaffirme juste après : WebKit réinitialise le scroll
 * après un popstate vers une entrée de hash, même avec scrollRestoration = 'manual'.
 */
export function restoreScroll(y: number) {
  window.scrollTo(0, y)
  requestAnimationFrame(() => window.scrollTo(0, y))
  window.setTimeout(() => window.scrollTo(0, y), 50)
}
