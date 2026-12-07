import { useEffect } from 'react'
import { TabBar } from './components/TabBar'
import { useHashRoute, type Tab } from './lib/useHashRoute'
import { HomeTab } from './tabs/HomeTab'
import { NewsletterTab } from './tabs/NewsletterTab'
import { ProfileTab } from './tabs/ProfileTab'
import { ScheduleTab } from './tabs/ScheduleTab'


export default function App() {
  const { route, navigate } = useHashRoute()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [route.tab])

  const go = (t: Tab) => navigate(t)

  return (
    <div className="min-h-dvh">
      <main
        className="mx-auto w-full max-w-[520px] px-5"
        style={{
          paddingTop: 'calc(env(safe-area-inset-top) + 12px)',
          paddingBottom: 'calc(env(safe-area-inset-bottom) + 96px)',
          paddingLeft: 'max(20px, env(safe-area-inset-left))',
          paddingRight: 'max(20px, env(safe-area-inset-right))',
        }}
      >
        <div key={route.tab} className="anim-tab-in">
          {route.tab === 'accueil' && <HomeTab onNavigate={go} />}
          {route.tab === 'programmation' && <ScheduleTab />}
          {route.tab === 'newsletter' && <NewsletterTab articleId={route.sub} onOpen={(id) => navigate('newsletter', id)} />}
          {route.tab === 'profil' && <ProfileTab />}
        </div>
      </main>
      <TabBar current={route.tab} onChange={go} />
    </div>
  )
}
