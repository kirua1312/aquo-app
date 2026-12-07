import { useCallback, useEffect, useState } from 'react'

export const TABS = ['accueil', 'programmation', 'newsletter', 'profil'] as const
export type Tab = (typeof TABS)[number]

export interface Route {
  tab: Tab
  sub: string | null
}

function parse(hash: string): Route {
  const [rawTab, sub] = hash.replace(/^#\/?/, '').split('/')
  const tab = (TABS as readonly string[]).includes(rawTab) ? (rawTab as Tab) : 'accueil'
  return { tab, sub: sub ? decodeURIComponent(sub) : null }
}

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash))

  useEffect(() => {
    const onHash = () => setRoute(parse(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = useCallback((tab: Tab, sub?: string | null) => {
    const next = `#${tab}${sub ? `/${encodeURIComponent(sub)}` : ''}`
    if (window.location.hash !== next) window.location.hash = next
  }, [])

  return { route, navigate }
}
